import { prisma } from "./prisma";
import { EntryType, Currency, Prisma } from "@prisma/client";
import { createSecureAuditLog } from "./audit";

export async function internalTransfer({
  senderUserId,
  recipientIdentifier, // email or @username
  amount,
  currency,
  description,
}: {
  senderUserId: string;
  recipientIdentifier: string;
  amount: number | Prisma.Decimal;
  currency: Currency;
  description?: string;
}) {
  const cleanRecipient = recipientIdentifier.startsWith("@")
    ? recipientIdentifier.substring(1)
    : recipientIdentifier;

  return await prisma.$transaction(async (tx) => {
    // 1. Find sender account
    const senderAccount = await tx.account.findUnique({
      where: { userId_currency: { userId: senderUserId, currency } },
    });

    if (!senderAccount || senderAccount.availableBalance.lt(amount)) {
      throw new Error("Insufficient funds or account not found");
    }

    // 2. Find recipient
    const recipient = await tx.user.findFirst({
      where: {
        OR: [{ email: cleanRecipient }, { username: cleanRecipient }],
      },
    });

    if (!recipient) throw new Error("Recipient not found");
    if (recipient.id === senderUserId) throw new Error("Cannot transfer to self");

    // 3. Find/Create recipient account for this currency
    let recipientAccount = await tx.account.findUnique({
      where: { userId_currency: { userId: recipient.id, currency } },
    });

    if (!recipientAccount) {
      recipientAccount = await tx.account.create({
        data: {
          userId: recipient.id,
          currency,
          accountNumber: "SKB-" + Math.floor(Math.random() * 1000000000).toString().padStart(9, "0"),
          iban: "US" + Math.floor(Math.random() * 1000000000000000000).toString().padStart(18, "0"),
          balance: 0,
          availableBalance: 0,
        },
      });
    }

    // 4. Create Ledger Entries
    const debitEntry = await tx.ledgerEntry.create({
      data: {
        accountId: senderAccount.id,
        type: "TRANSFER",
        amount: new Prisma.Decimal(amount).negated(),
        description: description || `Transfer to ${recipient.name || recipient.email}`,
      },
    });

    const creditEntry = await tx.ledgerEntry.create({
      data: {
        accountId: recipientAccount.id,
        type: "TRANSFER",
        amount: new Prisma.Decimal(amount),
        description: description || `Transfer from ${senderAccount.id}`, // Better to use sender name but for privacy we use ID or "Secure Sender"
      },
    });

    // 5. Update Balances
    await tx.account.update({
      where: { id: senderAccount.id },
      data: {
        balance: { decrement: amount },
        availableBalance: { decrement: amount },
      },
    });

    await tx.account.update({
      where: { id: recipientAccount.id },
      data: {
        balance: { increment: amount },
        availableBalance: { increment: amount },
      },
    });

    return { debitEntry, creditEntry };
  });
}
