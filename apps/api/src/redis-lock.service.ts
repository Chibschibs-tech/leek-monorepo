import { Injectable } from "@nestjs/common";
import Redis from "ioredis";

@Injectable()
export class RedisLockService {
  private client: Redis;

  constructor() {
    const url = process.env.REDIS_URL || "redis://localhost:6379";
    this.client = new Redis(url);
  }

  async withLock<T>(key: string, ttlMs: number, fn: () => Promise<T>): Promise<T> {
    const lockKey = `lock:${key}`;
    const token = Math.random().toString(36).slice(2);
    const acquired = await this.client.set(lockKey, token, "PX", ttlMs, "NX");
    if (!acquired) throw new Error("LockBusy");
    try {
      return await fn();
    } finally {
      await this.client.del(lockKey);
    }
  }
}
