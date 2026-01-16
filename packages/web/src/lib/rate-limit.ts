import { NextRequest, NextResponse } from "next/server";
import { LRUCache } from "lru-cache";

const tokenCache = new LRUCache({
  max: 500,
  ttl: 60000, // 1 minute
});

export async function rateLimit(request: NextRequest, limit: number = 20) {
  const ip = request.ip ?? "127.0.0.1";
  const token = `ratelimit_${ip}`;
  const tokenCount = (tokenCache.get(token) as number[]) || [0];

  if (tokenCount[0] === 0) {
    tokenCache.set(token, [1]);
  } else {
    tokenCount[0] += 1;
    tokenCache.set(token, tokenCount);
  }

  if (tokenCount[0] > limit) {
    return false;
  }
  return true;
}
