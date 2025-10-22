import { Router } from "express";
import * as TxController from "../controllers/transactionscontroller";
import { requireAuth } from "../middlewares/auth";

const router = Router();

router.post("/", requireAuth, TxController.createTransaction);
router.get("/", requireAuth, TxController.getAllTransactions);
router.get("/:transaction_id", requireAuth, TxController.getTransactionDetail);
router.get("/statistics", TxController.getStatistics);

export default router;
