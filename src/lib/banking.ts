import { prisma } from "@/lib/prisma";
import { EntryType, Prisma } from "@prisma/client";

export async function createLedgerEntry(
  accountId: string,
  type: EntryType,
  amount: number | Prisma.Decimal,
  description: string,
  reference?: string,
  metadata?: any,
  updateAvailable: boolean = true
) {
  return await prisma.$transaction(async (tx) => {
    // 1. Create the ledger entry
    const entry = await tx.ledgerEntry.create({
      data: {
        accountId,
        type,
        amount: new Prisma.Decimal(amount),
        description,
        reference,
        metadata,
      },
    });

    // 2. Update the account balance
    let balanceChange = new Prisma.Decimal(amount);

    if (type === EntryType.DEBIT || type === EntryType.FEE) {
      if (balanceChange.isPositive()) {
        balanceChange = balanceChange.negated();
      }
    } else if (type === EntryType.CREDIT || type === EntryType.INTEREST) {
      if (balanceChange.isNegative()) {
        balanceChange = balanceChange.abs();
      }
    }

    const updateData: any = {
      balance: { increment: balanceChange },
    };

    if (updateAvailable) {
      updateData.availableBalance = { increment: balanceChange };
    }

    const account = await tx.account.update({
      where: { id: accountId },
      data: updateData,
    });

    return { entry, account };
  });
}

export async function getCalculatedBalance(accountId: string) {
  const entries = await prisma.ledgerEntry.findMany({
    where: { accountId },
  });

  return entries.reduce((acc, entry) => {
    let amount = new Prisma.Decimal(entry.amount);
    if (entry.type === EntryType.DEBIT || entry.type === EntryType.FEE) {
      amount = amount.negated();
    }
    return acc.plus(amount);
  }, new Prisma.Decimal(0));
}
