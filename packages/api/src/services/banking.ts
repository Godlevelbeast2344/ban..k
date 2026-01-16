import { prisma } from "@bank/db";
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
  return await prisma.$transaction(async (tx: any) => {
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

    let balanceChange = new Prisma.Decimal(amount);

    if (type === EntryType.WITHDRAW || type === EntryType.FEE || type === EntryType.TRANSFER) {
      if (balanceChange.isPositive()) {
        balanceChange = balanceChange.negated();
      }
    } else if (type === EntryType.DEPOSIT || type === EntryType.INTEREST) {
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
