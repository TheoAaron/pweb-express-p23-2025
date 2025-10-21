import express from "express";
import dotenv from "dotenv";
import path from "path";
// load env from backend/.env explicitly
dotenv.config({ path: path.join(__dirname, ".env") });
import authRouter from "./routers/auth.router";

const app = express();

app.use(express.json());

// check endpoint
app.get("/", (_, response) => {
  response.status(200).send("Server is up and running 💫");
});

// auth endpoints
app.use("/auth", authRouter);

const PORT = Number(process.env.PORT ?? 4000);
app.listen(PORT, () => {
  console.log(`Express is running on Port ${PORT}`);
});