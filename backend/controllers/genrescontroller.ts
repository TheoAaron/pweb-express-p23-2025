import { Request, Response } from "express";
import * as GenresService from "../services/genresservice";

export async function createGenre(req: Request, res: Response) {
  try {
    const { name } = req.body ?? {};
    if (!name) return res.status(400).json({ message: "name is required" });
    const genre = await GenresService.createGenre({ name });
    return res.status(201).json({ genre });
  } catch (err: any) {
    const msg = err?.message ?? "Failed to create genre";
    const code = msg.includes("already") ? 409 : 400;
    return res.status(code).json({ message: msg });
  }
}

export async function getAllGenres(_req: Request, res: Response) {
  try {
    const genres = await GenresService.getAllGenres();
    return res.status(200).json({ data: genres });
  } catch (err: any) {
    return res.status(400).json({ message: err?.message ?? "Failed to fetch genres" });
  }
}

export async function getGenreDetail(req: Request, res: Response) {
  try {
    const id = req.params.genre_id;
    const genre = await GenresService.getGenreById(id);
    if (!genre) return res.status(404).json({ message: "Genre not found" });
    return res.status(200).json({ genre });
  } catch (err: any) {
    return res.status(400).json({ message: err?.message ?? "Failed" });
  }
}

export async function updateGenre(req: Request, res: Response) {
  try {
    const id = req.params.genre_id;
    const { name } = req.body ?? {};
    if (!name) return res.status(400).json({ message: "name is required" });
    const genre = await GenresService.updateGenre(id, { name });
    return res.status(200).json({ genre });
  } catch (err: any) {
    const msg = err?.message ?? "Failed to update";
    const code = msg.includes("already") ? 409 : 400;
    return res.status(code).json({ message: msg });
  }
}

export async function deleteGenre(req: Request, res: Response) {
  try {
    const id = req.params.genre_id;
    await GenresService.deleteGenre(id);
    return res.status(200).json({ success: true, id });
  } catch (err: any) {
    return res.status(400).json({ message: err?.message ?? "Failed to delete" });
  }
}
