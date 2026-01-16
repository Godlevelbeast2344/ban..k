import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { createSecureAuditLog } from "@/lib/audit";

export async function POST(req: Request) {
  const session = await getServerSession(authOptions);

  if (!session || session.user.role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { title, message, type, segment } = await req.json();

    // segment can be "ALL", "ELITE", "PRIVATE", etc.
    const users = await prisma.user.findMany({
      where: segment && segment !== "ALL" ? { tier: segment } : {},
    });

    await prisma.notification.createMany({
      data: users.map((u) => ({
        userId: u.id,
        title,
        message,
        type: type || "INFO",
      })),
    });

    await createSecureAuditLog({
      userId: session.user.id,
      action: "BROADCAST_ANNOUNCEMENT",
      details: `Broadcasted "${title}" to ${users.length} users in segment ${segment || "ALL"}`,
    });

    return NextResponse.json({ success: true, count: users.length });
  } catch (error) {
    console.error("Broadcast error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
