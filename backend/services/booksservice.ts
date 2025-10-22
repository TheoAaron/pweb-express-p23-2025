import prisma from "../utils/prisma";
import { Prisma } from "@prisma/client";

type GetBooksOptions = {
  q?: string;
  genre?: string;
  min_price?: string;
  max_price?: string;
  min_year?: number;
  max_year?: number;
  sort?: string;
  page?: number;
  per_page?: number;
};

export async function createBook(data: any) {
  // unique title
  const exists = await prisma.book.findUnique({ where: { title: data.title } });
  if (exists) throw new Error("Title already exists");
  const price = data.price != null ? new Prisma.Decimal(data.price) : undefined;
  const book = await prisma.book.create({
    data: {
      title: data.title,
      writer: data.writer,
      publisher: data.publisher,
      publicationYear: data.publication_year,
      description: data.description ?? null,
      price,
      stockQuantity: data.stock_quantity,
      genre: { connect: { id: data.genre_id } }
    },
    include: { genre: true }
  });
  return book;
}

export async function getBooks(opts: GetBooksOptions) {
  const page = opts.page && opts.page > 0 ? opts.page : 1;
  const per_page = opts.per_page && opts.per_page > 0 ? Math.min(opts.per_page, 100) : 10;
  const skip = (page - 1) * per_page;

  const where: any = { deletedAt: null };
  if (opts.q) {
    where.OR = [
      { title: { contains: opts.q, mode: "insensitive" } },
      { writer: { contains: opts.q, mode: "insensitive" } },
      { publisher: { contains: opts.q, mode: "insensitive" } },
      { description: { contains: opts.q, mode: "insensitive" } }
    ];
  }
  if (opts.genre) where.genreId = opts.genre;
  if (opts.min_year || opts.max_year) {
    where.publicationYear = {} as any;
    if (opts.min_year) where.publicationYear.gte = opts.min_year;
    if (opts.max_year) where.publicationYear.lte = opts.max_year;
  }
  if (opts.min_price || opts.max_price) {
    where.price = {} as any;
    if (opts.min_price) where.price.gte = new Prisma.Decimal(opts.min_price);
    if (opts.max_price) where.price.lte = new Prisma.Decimal(opts.max_price);
  }

  // sort mapping
  let orderBy: any = { createdAt: "desc" };
  switch (opts.sort) {
    case "price_asc":
      orderBy = { price: "asc" };
      break;
    case "price_desc":
      orderBy = { price: "desc" };
      break;
    case "year_asc":
      orderBy = { publicationYear: "asc" };
      break;
    case "year_desc":
      orderBy = { publicationYear: "desc" };
      break;
    case "title_asc":
      orderBy = { title: "asc" };
      break;
    default:
      orderBy = { createdAt: "desc" };
  }

  const [total, items] = await Promise.all([
    prisma.book.count({ where }),
    prisma.book.findMany({ where, include: { genre: true }, orderBy, skip, take: per_page })
  ]);

  return {
    meta: { page, per_page, total_pages: Math.ceil(total / per_page), total_items: total },
    data: items
  };
}

export async function getBookById(id: string) {
  const book = await prisma.book.findFirst({ where: { id, deletedAt: null }, include: { genre: true } });
  return book;
}

export async function updateBook(id: string, data: any) {
  // if title changed, check unique
  if (data.title) {
    const exists = await prisma.book.findUnique({ where: { title: data.title } });
    if (exists && exists.id !== id) throw new Error("Title already exists");
  }
  const payload: any = {};
  if (data.title !== undefined) payload.title = data.title;
  if (data.writer !== undefined) payload.writer = data.writer;
  if (data.publisher !== undefined) payload.publisher = data.publisher;
  if (data.publication_year !== undefined) payload.publicationYear = data.publication_year;
  if (data.description !== undefined) payload.description = data.description;
  if (data.price !== undefined) payload.price = new Prisma.Decimal(data.price);
  if (data.stock_quantity !== undefined) payload.stockQuantity = data.stock_quantity;
  if (data.genre_id !== undefined) payload.genre = { connect: { id: data.genre_id } };

  const book = await prisma.book.update({ where: { id }, data: payload, include: { genre: true } });
  return book;
}

export async function deleteBook(id: string) {
  const book = await prisma.book.update({ where: { id }, data: { deletedAt: new Date() } });
  return book;
}
