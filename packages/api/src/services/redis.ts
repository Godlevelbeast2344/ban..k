import { LRUCache } from "lru-cache";

// Mock Redis for institutional JWT deny-list
const denyList = new LRUCache({
  max: 5000,
  ttl: 1000 * 60 * 60 * 24 * 7, // 7 days
});

export const redis = {
  get: (key: string) => denyList.get(key),
  set: (key: string, value: any) => denyList.set(key, value),
  exists: (key: string) => denyList.has(key),
};
