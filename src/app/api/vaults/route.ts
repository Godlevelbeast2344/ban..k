import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { Currency } from "@prisma/client";

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);

  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const { name, currency, targetAmount, lockUntil } = await req.json();

    const vault = await prisma.savingsVault.create({
      data: {
        userId: session.user.id,
        name,
        currency: currency as Currency,
        targetAmount: targetAmount ? new Number(targetAmount).toString() : null,
        lockUntil: lockUntil ? new Date(lockUntil) : null,
        apr: 0.05, // 5% APR for vaults
      },
    });

    return NextResponse.json(vault);
  } catch (error) {
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const vaults = await prisma.savingsVault.findMany({
    where: { userId: session.user.id },
  });

  return NextResponse.json(vaults);
}
