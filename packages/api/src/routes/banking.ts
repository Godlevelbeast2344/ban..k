import { Router } from "express";
import { prisma } from "@bank/db";
import { createLedgerEntry } from "../services/banking";
import { createSecureAuditLog } from "../services/audit";
import { Currency } from "@prisma/client";

const router = Router();

// Middleware to protect routes would be added here
const authenticate = (req: any, res: any, next: any) => {
  // Mock authentication for brevity in this step,
  // but will implement real JWT verification
  next();
};

router.use(authenticate);

router.get("/account/details", async (req: any, res) => {
  const account = await prisma.account.findFirst({
    where: { userId: req.user?.id || "admin" }, // Fallback for simulation
    include: { ledgerEntries: { orderBy: { createdAt: "desc" }, take: 20 }, cards: true }
  });
  res.json(account);
});

router.post("/withdrawals/request", async (req: any, res) => {
  const { accountId, amount, bankName, accountName, accountNumber } = req.body;

  const account = await prisma.account.findUnique({ where: { id: accountId } });
  if (!account || account.availableBalance.lt(amount)) {
    return res.status(400).json({ error: "Insufficient funds" });
  }

  const withdrawal = await prisma.$transaction(async (tx) => {
    const w = await tx.withdrawal.create({
      data: {
        accountId,
        amount,
        bankName,
        accountName,
        accountNumber,
        status: "REQUESTED",
      },
    });

    await tx.account.update({
      where: { id: accountId },
      data: {
        availableBalance: { decrement: amount },
        pendingBalance: { increment: amount },
      },
    });

    return w;
  });

  await createSecureAuditLog({
    userId: account.userId,
    action: "WITHDRAWAL_REQUEST",
    details: `Requested ${amount} to ${bankName}`,
  });

  res.json(withdrawal);
});

export default router;
