import { prisma } from "./prisma";
import { Currency, Prisma } from "@prisma/client";

// Institutional FX Rates (Mocked with precision)
export const FX_RATES: Record<string, number> = {
  "USD/EUR": 0.92,
  "EUR/USD": 1.08,
  "USD/GBP": 0.79,
  "GBP/USD": 1.27,
  "USD/CHF": 0.88,
  "CHF/USD": 1.14,
  "USD/BTC": 0.000015,
  "BTC/USD": 65000,
};

export const FX_SPREAD = 0.0025; // 0.25% spread

export async function convertCurrency(
  amount: number | Prisma.Decimal,
  from: Currency,
  to: Currency
): Promise<Prisma.Decimal> {
  if (from === to) return new Prisma.Decimal(amount);

  const pair = `${from}/${to}`;
  let rate = FX_RATES[pair];

  if (!rate) {
    // Try cross rate via USD
    if (from !== Currency.USD && to !== Currency.USD) {
      const toUsd = await convertCurrency(amount, from, Currency.USD);
      return await convertCurrency(toUsd, Currency.USD, to);
    }
    throw new Error(`FX Rate not found for ${pair}`);
  }

  // Apply spread (Institutional gain)
  const rateWithSpread = new Prisma.Decimal(rate).mul(1 - FX_SPREAD);
  return new Prisma.Decimal(amount).mul(rateWithSpread);
}

export async function settleDailyInterest() {
  const users = await prisma.user.findMany({
    include: { accounts: true },
  });

  const logs = [];

  for (const user of users) {
    for (const account of user.accounts) {
      const apr = getAprForTier(user.tier, account.currency);
      if (apr.isZero()) continue;

      // Continuous compounding approximation (daily)
      // A = P * (1 + r/n)^n -> for daily n=365
      const dailyInterest = account.balance.mul(apr.div(365));

      if (dailyInterest.gt(0)) {
        await prisma.$transaction(async (tx) => {
          await tx.ledgerEntry.create({
            data: {
              accountId: account.id,
              type: "INTEREST",
              amount: dailyInterest,
              description: "Daily institutional interest settlement",
            },
          });

          await tx.account.update({
            where: { id: account.id },
            data: {
              balance: { increment: dailyInterest },
              availableBalance: { increment: dailyInterest },
            },
          });
        });
        logs.push({ userId: user.id, amount: dailyInterest, currency: account.currency });
      }
    }
  }
  return logs;
}

function getAprForTier(tier: string, currency: Currency): Prisma.Decimal {
  // Elite tiers get better rates
  const base = {
    [Currency.USD]: 0.045, // 4.5%
    [Currency.EUR]: 0.035,
    [Currency.GBP]: 0.040,
    [Currency.CHF]: 0.015,
    [Currency.BTC]: 0.001,
  };

  const multiplier = tier === "ELITE" ? 1.5 : tier === "PRIVATE" ? 1.2 : 1.0;
  return new Prisma.Decimal(base[currency] || 0).mul(multiplier);
}
