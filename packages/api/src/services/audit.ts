import { prisma } from "@bank/db";
import crypto from "crypto";

export async function createSecureAuditLog({
  userId,
  action,
  details,
  ipAddress,
  userAgent,
}: {
  userId?: string;
  action: string;
  details: string;
  ipAddress?: string;
  userAgent?: string;
}) {
  const lastLog = await prisma.auditLog.findFirst({
    orderBy: { createdAt: "desc" },
  });

  const previousHash = lastLog?.hash || "0".repeat(64);

  const dataToHash = JSON.stringify({
    userId,
    action,
    details,
    ipAddress,
    userAgent,
    previousHash,
    timestamp: new Date().toISOString(),
  });

  const hash = crypto.createHash("sha256").update(dataToHash).digest("hex");

  return await prisma.auditLog.create({
    data: {
      userId,
      action,
      details,
      ipAddress,
      userAgent,
      previousHash,
      hash,
    },
  });
}
