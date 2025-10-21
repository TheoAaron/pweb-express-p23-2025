import prisma from "../utils/prisma";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

export type RegisterInput = {
  email: string;
  password: string;
  username?: string | null;
};

export type LoginInput = {
  email: string;
  password: string;
};

function signToken(userId: string) {
  const secret = process.env.JWT_SECRET;
  if (!secret) throw new Error("JWT_SECRET not set");
  return jwt.sign({ sub: userId }, secret, { expiresIn: "7d" });
}

export async function register(input: RegisterInput) {
  const { email, password, username } = input;
  const exists = await prisma.user.findUnique({ where: { email } });
  if (exists) {
    throw new Error("Email already in use");
  }
  const hash = await bcrypt.hash(password, 10);
  const user = await prisma.user.create({
    data: { email, password: hash, username: username ?? null },
    select: { id: true, email: true, username: true }
  });
  const token = signToken(user.id);
  return { user, token };
}

export async function login(input: LoginInput) {
  const { email, password } = input;
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) throw new Error("Invalid email or password");
  const ok = await bcrypt.compare(password, user.password);
  if (!ok) throw new Error("Invalid email or password");
  const token = signToken(user.id);
  const profile = { id: user.id, email: user.email, username: user.username };
  return { user: profile, token };
}

export async function getMe(userId: string) {
  const user = await prisma.user.findUnique({ where: { id: userId }, select: { id: true, email: true, username: true } });
  if (!user) throw new Error("User not found");
  return user;
}
