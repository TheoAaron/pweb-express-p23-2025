import { Router } from "express";
import * as GenresController from "../controllers/genrescontroller";
import { requireAuth } from "../middlewares/auth";

const router = Router();

router.post("/", requireAuth, GenresController.createGenre);
router.get("/", GenresController.getAllGenres);
router.get("/:genre_id", GenresController.getGenreDetail);
router.patch("/:genre_id", requireAuth, GenresController.updateGenre);
router.delete("/:genre_id", requireAuth, GenresController.deleteGenre);

export default router;
