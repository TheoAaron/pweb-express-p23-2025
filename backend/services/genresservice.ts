import prisma from "../utils/prisma";

export async function createGenre(data: { name: string; }) {
  const exists = await prisma.genre.findUnique({ where: { name: data.name } });
  if (exists) throw new Error("Genre already exists");
  const genre = await prisma.genre.create({ data: { name: data.name } });
  return genre;
}

export async function getAllGenres() {
  const genres = await prisma.genre.findMany({ where: { deletedAt: null } });
  return genres;
}

export async function getGenreById(id: string) {
  const genre = await prisma.genre.findFirst({ where: { id, deletedAt: null } });
  return genre;
}

export async function updateGenre(id: string, data: { name?: string }) {
  if (data.name) {
    const exists = await prisma.genre.findUnique({ where: { name: data.name } });
    if (exists && exists.id !== id) throw new Error("Genre already exists");
  }
  const genre = await prisma.genre.update({ where: { id }, data });
  return genre;
}

export async function deleteGenre(id: string) {
  // soft delete
  const genre = await prisma.genre.update({ where: { id }, data: { deletedAt: new Date() } });
  return genre;
}
