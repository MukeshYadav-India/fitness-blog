import type { NextRequest } from "next/server";
import { revalidatePath } from "next/cache";
import { redis, REDIS_KEYS } from "@/lib/redis";
import { generatePost } from "@/lib/ai-post-generator";

export async function GET(request: NextRequest) {
  // Verify Vercel cron secret — Vercel sends: Authorization: Bearer {CRON_SECRET}
  const authHeader = request.headers.get("authorization");
  const secret = process.env.CRON_SECRET;

  if (!secret) {
    return Response.json({ error: "CRON_SECRET environment variable is not set" }, { status: 500 });
  }

  if (authHeader !== `Bearer ${secret}`) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (!redis) {
    return Response.json(
      { error: "Redis not configured — set KV_REST_API_URL and KV_REST_API_TOKEN" },
      { status: 503 }
    );
  }

  // Generate post via Claude
  let post;
  try {
    post = await generatePost();
  } catch (err) {
    return Response.json(
      { error: `Post generation failed: ${err instanceof Error ? err.message : String(err)}` },
      { status: 500 }
    );
  }

  // Persist to Redis
  try {
    const json = JSON.stringify(post);
    await redis.lpush(REDIS_KEYS.postsList, json);
    await redis.set(REDIS_KEYS.postBySlug(post.slug), json);
  } catch (err) {
    return Response.json(
      { error: `Redis write failed: ${err instanceof Error ? err.message : String(err)}` },
      { status: 500 }
    );
  }

  // Bust the cached /blog listing page so the new post appears on next visit
  revalidatePath("/blog");

  return Response.json({
    success: true,
    slug: post.slug,
    title: post.title,
    publishedAt: post.publishedAt,
  });
}
