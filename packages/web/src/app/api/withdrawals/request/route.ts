import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);

  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { accountId, amount, bankName, accountName, accountNumber, routingNumber, swiftCode, notes } = await req.json();

    const account = await prisma.account.findUnique({
      where: { id: accountId, userId: (session.user as any).id },
    });

    if (!account) {
      return NextResponse.json({ error: "Account not found" }, { status: 404 });
    }

    if (account.availableBalance.lessThan(amount)) {
      return NextResponse.json({ error: "Insufficient funds" }, { status: 400 });
    }

    const withdrawal = await prisma.$transaction(async (tx) => {
      // Create withdrawal request
      const w = await tx.withdrawal.create({
        data: {
          accountId,
          amount,
          bankName,
          accountName,
          accountNumber,
          routingNumber,
          swiftCode,
          notes,
          status: "REQUESTED",
        },
      });

      // Update pending balance
      await tx.account.update({
        where: { id: accountId },
        data: {
          availableBalance: { decrement: amount },
          pendingBalance: { increment: amount },
        },
      });

      return w;
    });

    // Audit log
    await createSecureAuditLog({
      userId: (session.user as any).id,
      action: "WITHDRAWAL_REQUEST",
      details: `Requested withdrawal of ${amount} to ${bankName}`,
    });

    return NextResponse.json(withdrawal);
  } catch (error: any) {
    console.error("Withdrawal request error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
