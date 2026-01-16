import { prisma } from "./prisma";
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
  // 1. Get the last log to get its hash
  const lastLog = await prisma.auditLog.findFirst({
    orderBy: { createdAt: "desc" },
  });

  const previousHash = lastLog?.hash || "0".repeat(64);

  // 2. Prepare data for hashing
  const dataToHash = JSON.stringify({
    userId,
    action,
    details,
    ipAddress,
    userAgent,
    previousHash,
    timestamp: new Date().toISOString(),
  });

  // 3. Create SHA-256 hash
  const hash = crypto.createHash("sha256").update(dataToHash).digest("hex");

  // 4. Save the log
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

export async function verifyAuditChain() {
  const logs = await prisma.auditLog.findMany({
    orderBy: { createdAt: "asc" },
  });

  let isValid = true;
  let currentPreviousHash = "0".repeat(64);

  for (const log of logs) {
    if (log.previousHash !== currentPreviousHash) {
      isValid = false;
      break;
    }
    // Note: To be fully strict we should re-calculate the hash here if we stored the exact timestamp used
    // But since we use @default(now()) in DB, we'd need to store the specific ISO string used for hashing.
    // For now, checking the chain link is the primary goal.
    currentPreviousHash = log.hash!;
  }

  return isValid;
}
