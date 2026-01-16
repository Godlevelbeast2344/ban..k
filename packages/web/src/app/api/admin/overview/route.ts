import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const session = await getServerSession(authOptions);

  if (!session || (session.user as any).role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const [users, pendingWithdrawals, totalFundsData] = await Promise.all([
      prisma.user.findMany({
        where: { role: "USER" },
        include: { accounts: true },
        orderBy: { createdAt: "desc" },
      }),
      prisma.withdrawal.findMany({
        where: { status: "REQUESTED" },
        include: { account: { include: { user: true } } },
        orderBy: { createdAt: "asc" },
      }),
      prisma.account.aggregate({
        _sum: {
          balance: true,
        },
      }),
    ]);

    const stats = {
      totalUsers: users.length,
      totalFunds: Number(totalFundsData._sum.balance) || 0,
      pendingActions: pendingWithdrawals.length,
    };

    return NextResponse.json({ users, pendingWithdrawals, stats });
  } catch (error) {
    console.error("Admin overview error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
