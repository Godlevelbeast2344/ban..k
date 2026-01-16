import { Router } from "express";
import { prisma } from "@bank/db";
import { authenticate, authorizeAdmin } from "../middleware/auth";
import { createLedgerEntry } from "../services/banking";
import { createSecureAuditLog } from "../services/audit";
import { EntryType, WithdrawalStatus } from "@prisma/client";

const router = Router();

router.use(authenticate, authorizeAdmin);

router.get("/overview", async (req, res) => {
  const [users, pendingWithdrawals, totalFundsData] = await Promise.all([
    prisma.user.findMany({
      where: { role: "USER" },
      include: { accounts: true },
    }),
    prisma.withdrawal.findMany({
      where: { status: "REQUESTED" },
      include: { account: { include: { user: true } } },
    }),
    prisma.account.aggregate({
      _sum: { balance: true },
    }),
  ]);

  res.json({
    users,
    pendingWithdrawals,
    stats: {
      totalUsers: users.length,
      totalFunds: Number(totalFundsData._sum.balance) || 0,
    }
  });
});

router.post("/adjust-balance", async (req: any, res) => {
  const { accountId, amount, type, description } = req.body;
  const { entry, account } = await createLedgerEntry(
    accountId,
    type as EntryType,
    amount,
    description
  );

  await createSecureAuditLog({
    userId: req.user.id,
    action: "ADMIN_ADJUSTMENT",
    details: `Adjusted account ${accountId} by ${amount} (${type})`,
  });

  res.json({ entry, account });
});

export default router;
