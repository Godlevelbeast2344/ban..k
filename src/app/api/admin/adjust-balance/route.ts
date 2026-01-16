import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { createLedgerEntry } from "@/lib/banking";
import { EntryType } from "@prisma/client";
import { sendEmail, getBalanceUpdateEmailHtml } from "@/lib/email";
import { formatCurrency } from "@/lib/utils";

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);

  if (!session || (session.user as any).role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { accountId, amount, type, description } = await req.json();

    if (!accountId || amount === undefined || !type || !description) {
      return NextResponse.json({ error: "Missing fields" }, { status: 400 });
    }

    const { entry, account } = await createLedgerEntry(
      accountId,
      type as EntryType,
      amount,
      description
    );

    // Create notification for the user
    await prisma.notification.create({
      data: {
        userId: account.userId,
        title: "Account Adjustment",
        message: `Your account balance has been adjusted by ${amount}. Reason: ${description}`,
        type: amount >= 0 ? "SUCCESS" : "WARNING",
      },
    });

    // Audit log
    await createSecureAuditLog({
      userId: (session.user as any).id,
      action: "ADMIN_ADJUSTMENT",
      details: `Adjusted account ${accountId} by ${amount} (${type}). Description: ${description}`,
    });

    // Send email to user
    const user = await prisma.user.findUnique({ where: { id: account.userId } });
    if (user) {
      await sendEmail({
        to: user.email,
        subject: "Account Balance Update",
        text: `Your account balance has been updated by ${amount}. Reason: ${description}`,
        html: getBalanceUpdateEmailHtml(user.name || "Client", formatCurrency(amount), type, description),
      });
    }

    return NextResponse.json({ entry, account });
  } catch (error: any) {
    console.error("Admin adjustment error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
