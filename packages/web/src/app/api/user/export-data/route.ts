import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  try {
    const userData = await prisma.user.findUnique({
      where: { id: session.user.id },
      include: {
        accounts: { include: { ledgerEntries: true } },
        auditLogs: true,
        vaults: true,
      },
    });

    return NextResponse.json(userData);
  } catch (error) {
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
