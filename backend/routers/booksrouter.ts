import { Router } from "express";
import * as BooksController from "../controllers/bookscontroller";
import { requireAuth } from "../middlewares/auth";

const router = Router();

router.post("/", requireAuth, BooksController.createBook);
router.get("/", BooksController.getAllBooks);
router.get("/:book_id", BooksController.getBookDetail);
router.get("/genre/:genre_id", BooksController.getBooksByGenre);
router.patch("/:book_id", requireAuth, BooksController.updateBook);
router.delete("/:book_id", requireAuth, BooksController.deleteBook);

export default router;
