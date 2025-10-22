import { Request, Response } from "express";
import * as BooksService from "../services/booksservice";

export async function createBook(req: Request, res: Response) {
  try {
    const body = req.body ?? {};
    // basic validation
    const required = ["title", "writer", "publisher", "publication_year", "price", "stock_quantity", "genre_id"];
    for (const f of required) if (!Object.prototype.hasOwnProperty.call(body, f)) return res.status(400).json({ message: `${f} is required` });
    const book = await BooksService.createBook(body);
    return res.status(201).json({ book });
  } catch (err: any) {
    const msg = err?.message ?? "Failed to create book";
    const code = msg.includes("Title already exists") ? 409 : 400;
    return res.status(code).json({ message: msg });
  }
}

export async function getAllBooks(req: Request, res: Response) {
  try {
    const { q, genre, min_price, max_price, min_year, max_year, sort } = req.query;
    const page = parseInt(String(req.query.page ?? "1"), 10) || 1;
    const per_page = parseInt(String(req.query.per_page ?? "10"), 10) || 10;
    const data = await BooksService.getBooks({ q: q as string | undefined, genre: genre as string | undefined, min_price: min_price as string | undefined, max_price: max_price as string | undefined, min_year: min_year ? Number(min_year) : undefined, max_year: max_year ? Number(max_year) : undefined, sort: sort as string | undefined, page, per_page });
    return res.status(200).json(data);
  } catch (err: any) {
    return res.status(400).json({ message: err?.message ?? "Failed to fetch books" });
  }
}

export async function getBookDetail(req: Request, res: Response) {
  try {
    const id = req.params.book_id;
    const book = await BooksService.getBookById(id);
    if (!book) return res.status(404).json({ message: "Book not found" });
    return res.status(200).json({ book });
  } catch (err: any) {
    return res.status(400).json({ message: err?.message ?? "Failed" });
  }
}

export async function getBooksByGenre(req: Request, res: Response) {
  try {
    const genre_id = req.params.genre_id;
    const { q, min_price, max_price, min_year, max_year, sort } = req.query;
    const page = parseInt(String(req.query.page ?? "1"), 10) || 1;
    const per_page = parseInt(String(req.query.per_page ?? "10"), 10) || 10;
    const data = await BooksService.getBooks({ q: q as string | undefined, genre: genre_id, min_price: min_price as string | undefined, max_price: max_price as string | undefined, min_year: min_year ? Number(min_year) : undefined, max_year: max_year ? Number(max_year) : undefined, sort: sort as string | undefined, page, per_page });
    return res.status(200).json(data);
  } catch (err: any) {
    return res.status(400).json({ message: err?.message ?? "Failed" });
  }
}

export async function updateBook(req: Request, res: Response) {
  try {
    const id = req.params.book_id;
    const body = req.body ?? {};
    const book = await BooksService.updateBook(id, body);
    return res.status(200).json({ book });
  } catch (err: any) {
    const msg = err?.message ?? "Failed to update";
    const code = msg.includes("Title already exists") ? 409 : 400;
    return res.status(code).json({ message: msg });
  }
}

export async function deleteBook(req: Request, res: Response) {
  try {
    const id = req.params.book_id;
    await BooksService.deleteBook(id);
    return res.status(200).json({ success: true, id });
  } catch (err: any) {
    return res.status(400).json({ message: err?.message ?? "Failed to delete" });
  }
}
