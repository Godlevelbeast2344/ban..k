import { Request, Response, NextFunction } from "express";
import { LRUCache } from "lru-cache";

const cache = new LRUCache({
  max: 500,
  ttl: 60000,
});

export const rateLimiter = (limit: number = 20) => {
  return (req: Request, res: Response, next: NextFunction) => {
    const ip = req.ip || "127.0.0.1";
    const count = (cache.get(ip) as number) || 0;

    if (count >= limit) {
      return res.status(429).json({ error: "Institutional rate limit exceeded. Connection throttled." });
    }

    cache.set(ip, count + 1);
    next();
  };
};
