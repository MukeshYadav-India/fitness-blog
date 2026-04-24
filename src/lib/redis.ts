import { Redis } from "@upstash/redis";

// Redis.fromEnv() reads KV_REST_API_URL + KV_REST_API_TOKEN (provisioned by Upstash Marketplace)
// Returns null when env vars are absent so callers can gracefully fall back to static data
function createClient(): Redis | null {
  try {
    return Redis.fromEnv();
  } catch {
    return null;
  }
}

export const redis = createClient();

export const REDIS_KEYS = {
  postsList: "blog:posts",
  postBySlug: (slug: string) => `blog:post:${slug}`,
  usedTopics: "blog:used-topics",
} as const;
