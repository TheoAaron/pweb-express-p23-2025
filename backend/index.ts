import express from "express";
import dotenv from "dotenv";
import path from "path";
// load env from backend/.env explicitly
dotenv.config({ path: path.join(__dirname, ".env") });
import authRouter from "./routers/authrouter";
import booksRouter from "./routers/booksrouter";
import genresRouter from "./routers/genresrouter";
import transactionsRouter from "./routers/transactionsrouter";

const app = express();

app.use(express.json());

// check endpoint
app.get("/", (_, response) => {
  response.status(200).send("Server is up and running 💫");
});

// auth endpoints
app.use("/auth", authRouter);

// books endpoints
app.use("/books", booksRouter);

// genres endpoints
app.use("/genre", genresRouter);

// transactions endpoints
app.use("/transactions", transactionsRouter);

const PORT = Number(process.env.PORT ?? 4000);
app.listen(PORT, () => {
  console.log(`Express is running on Port ${PORT}`);
});