import prisma from "../utils/prisma";
import { Prisma } from "@prisma/client";

type PurchaseItem = { book_id: string; quantity: number };

export async function createTransaction(userId: string, items: PurchaseItem[]) {
  if (!items || !Array.isArray(items) || items.length === 0) throw new Error("No items to purchase");

  // load books
  const bookIds = items.map((i) => i.book_id);
  const books = await prisma.book.findMany({ where: { id: { in: bookIds }, deletedAt: null } });
  const booksById: Record<string, any> = {};
  for (const b of books) booksById[b.id] = b;

  // validate stock
  for (const it of items) {
    const b = booksById[it.book_id];
    if (!b) throw new Error(`Book not found: ${it.book_id}`);
    if (b.stockQuantity < it.quantity) throw new Error(`Insufficient stock for book ${b.title}`);
  }

  // perform atomic transaction: create order, create order_items, decrement stock
  const result = await prisma.$transaction(async (tx) => {
    const order = await tx.order.create({ data: { userId } });
    for (const it of items) {
      const b = booksById[it.book_id];
      // create order_item
      await tx.orderItem.create({ data: { orderId: order.id, bookId: it.book_id, quantity: it.quantity } });
      // decrement stock
      await tx.book.update({ where: { id: it.book_id }, data: { stockQuantity: b.stockQuantity - it.quantity } });
    }
    return order;
  });

  return result;
}

export async function getTransactions(userId: string, page = 1, per_page = 10) {
  const skip = (page - 1) * per_page;
  const [total, items] = await Promise.all([
    prisma.order.count({ where: { userId } }),
    prisma.order.findMany({ where: { userId }, include: { items: { include: { book: { include: { genre: true } } } } }, orderBy: { createdAt: "desc" }, skip, take: per_page })
  ]);
  return { meta: { page, per_page, total_pages: Math.ceil(total / per_page), total_items: total }, data: items };
}

export async function getTransactionById(userId: string, id: string) {
  const order = await prisma.order.findFirst({ where: { id, userId }, include: { items: { include: { book: { include: { genre: true } } } } } });
  return order;
}

export async function getStatistics() {
  // Fetch all orders with items and book info (small dataset expectation)
  const orders = await prisma.order.findMany({ include: { items: { include: { book: { include: { genre: true } } } } } });

  const totalTransactions = orders.length;
  let sumAll = 0;
  const genreCounts: Record<string, { id: string; name: string; orders: Set<string>; count: number }> = {};

  for (const o of orders) {
    let orderTotal = 0;
    for (const it of o.items) {
      const price = it.book.price ? Number(String(it.book.price)) : 0;
      orderTotal += price * it.quantity;
      const g = it.book.genre;
      if (g) {
        if (!genreCounts[g.id]) genreCounts[g.id] = { id: g.id, name: g.name, orders: new Set(), count: 0 };
        genreCounts[g.id].orders.add(o.id);
        genreCounts[g.id].count += 1; // count of items sold
      }
    }
    sumAll += orderTotal;
  }

  const avgTransaction = totalTransactions > 0 ? sumAll / totalTransactions : 0;

  // compute genre with most/least transactions (by number of orders that include the genre)
  const genreOrderCounts = Object.values(genreCounts).map((g) => ({ id: g.id, name: g.name, ordersCount: g.orders.size }));
  genreOrderCounts.sort((a, b) => b.ordersCount - a.ordersCount);

  const topGenre = genreOrderCounts[0] ?? null;
  const bottomGenre = genreOrderCounts.length > 0 ? genreOrderCounts[genreOrderCounts.length - 1] : null;

  return {
    totalTransactions,
    avgTransaction,
    topGenre,
    bottomGenre
  };
}
