import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { settleDailyInterest } from "@/lib/banking-engine";
import { createSecureAuditLog } from "@/lib/audit";

export async function POST() {
  const session = await getServerSession(authOptions);

  if (!session || session.user.role !== "ADMIN") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const logs = await settleDailyInterest();

    await createSecureAuditLog({
      userId: session.user.id,
      action: "INTEREST_SETTLEMENT",
      details: `Manually triggered daily interest settlement for ${logs.length} accounts`,
    });

    return NextResponse.json({ message: "Interest settled", count: logs.length });
  } catch (error) {
    console.error("Interest settlement error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
