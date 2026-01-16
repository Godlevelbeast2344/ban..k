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
    const { content, targetUserId } = await req.json();

    const isAdmin = (session.user as any).role === "ADMIN";
    const userId = isAdmin && targetUserId ? targetUserId : (session.user as any).id;

    const message = await prisma.message.create({
      data: {
        userId,
        content,
        isAdmin,
      },
    });

    return NextResponse.json(message);
  } catch (error) {
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
