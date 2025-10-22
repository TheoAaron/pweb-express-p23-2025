import { Request, Response } from "express";
import * as TxService from "../services/transactionsservice";
import { AuthenticatedRequest } from "../middlewares/auth";

export async function createTransaction(req: AuthenticatedRequest, res: Response) {
  try {
    if (!req.userId) return res.status(401).json({ message: "Unauthorized" });
    const items = req.body?.items;
    const tx = await TxService.createTransaction(req.userId, items);
    return res.status(201).json({ order: tx });
  } catch (err: any) {
    return res.status(400).json({ message: err?.message ?? "Failed to create transaction" });
  }
}

export async function getAllTransactions(req: AuthenticatedRequest, res: Response) {
  try {
    if (!req.userId) return res.status(401).json({ message: "Unauthorized" });
    const page = parseInt(String(req.query.page ?? "1"), 10) || 1;
    const per_page = parseInt(String(req.query.per_page ?? "10"), 10) || 10;
    const data = await TxService.getTransactions(req.userId, page, per_page);
    return res.status(200).json(data);
  } catch (err: any) {
    return res.status(400).json({ message: err?.message ?? "Failed" });
  }
}

export async function getTransactionDetail(req: AuthenticatedRequest, res: Response) {
  try {
    if (!req.userId) return res.status(401).json({ message: "Unauthorized" });
    const id = req.params.transaction_id;
    const order = await TxService.getTransactionById(req.userId, id);
    if (!order) return res.status(404).json({ message: "Transaction not found" });
    return res.status(200).json({ order });
  } catch (err: any) {
    return res.status(400).json({ message: err?.message ?? "Failed" });
  }
}

export async function getStatistics(_req: Request, res: Response) {
  try {
    const stats = await TxService.getStatistics();
    return res.status(200).json({ stats });
  } catch (err: any) {
    return res.status(400).json({ message: err?.message ?? "Failed" });
  }
}
