import Anthropic from "@anthropic-ai/sdk";
import type { Post } from "./posts";
import { redis, REDIS_KEYS } from "./redis";

const client = new Anthropic();

// Verified working Unsplash fitness photo IDs (already used in static posts)
const COVER_IMAGES = [
  "https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=1200&q=80",
  "https://images.unsplash.com/photo-1476480862126-209bfaa8edc8?w=1200&q=80",
  "https://images.unsplash.com/photo-1490645935967-10de6ba17061?w=1200&q=80",
];

function randomCoverImage(): string {
  return COVER_IMAGES[Math.floor(Math.random() * COVER_IMAGES.length)];
}

function slugify(title: string): string {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .slice(0, 80);
}

async function getUsedTopics(): Promise<string[]> {
  if (!redis) return [];
  try {
    return (await redis.lrange(REDIS_KEYS.usedTopics, 0, 29)) as string[];
  } catch {
    return [];
  }
}

async function recordUsedTopic(title: string): Promise<void> {
  if (!redis) return;
  try {
    await redis.lpush(REDIS_KEYS.usedTopics, title);
    await redis.ltrim(REDIS_KEYS.usedTopics, 0, 29);
  } catch {
    // non-fatal — topic tracking failure should not block post creation
  }
}

const CATEGORIES = ["Strength", "Cardio", "Nutrition", "Recovery", "Mindset"] as const;

export async function generatePost(): Promise<Post> {
  const usedTopics = await getUsedTopics();
  const avoidSection =
    usedTopics.length > 0
      ? `\n\nAvoid repeating these recently covered topics: ${usedTopics.slice(0, 10).join(", ")}.`
      : "";

  const prompt = `You are a fitness expert writing for a blog aimed at intermediate-level gym-goers.

Generate ONE new fitness blog post. Return ONLY a valid JSON object — no markdown fences, no preamble, just the raw JSON.

Allowed categories: ${CATEGORIES.join(", ")}${avoidSection}

JSON fields:
{
  "title": "engaging specific title, 6-12 words",
  "excerpt": "1-2 sentence summary, 30-50 words",
  "body": "5-8 paragraphs separated by \\n\\n; use ## Heading for section headings; end with --- on its own line followed by a short motivational closing sentence",
  "category": "one of: ${CATEGORIES.join(", ")}",
  "tags": ["3-5", "lowercase-hyphenated", "tags"]
}`;

  const message = await client.messages.create({
    model: "claude-haiku-4-5-20251001",
    max_tokens: 1200,
    messages: [{ role: "user", content: prompt }],
  });

  const rawText = message.content
    .filter((b) => b.type === "text")
    .map((b) => (b as { type: "text"; text: string }).text)
    .join("");

  const jsonMatch = rawText.match(/\{[\s\S]*\}/);
  if (!jsonMatch) {
    throw new Error(`Claude returned non-JSON response: ${rawText.slice(0, 200)}`);
  }

  const parsed = JSON.parse(jsonMatch[0]) as {
    title: string;
    excerpt: string;
    body: string;
    category: string;
    tags: string[];
  };

  if (
    !parsed.title ||
    !parsed.body ||
    !parsed.excerpt ||
    !parsed.category ||
    !Array.isArray(parsed.tags)
  ) {
    throw new Error(`Missing required fields in response: ${JSON.stringify(parsed)}`);
  }

  const category = (CATEGORIES as readonly string[]).includes(parsed.category)
    ? parsed.category
    : "Strength";

  const post: Post = {
    slug: slugify(parsed.title),
    title: parsed.title,
    excerpt: parsed.excerpt,
    body: parsed.body,
    coverImage: randomCoverImage(),
    category,
    tags: parsed.tags.map((t) => String(t).toLowerCase().replace(/\s+/g, "-")),
    publishedAt: new Date().toISOString().split("T")[0],
    author: "Mukesh Yadav",
  };

  await recordUsedTopic(parsed.title);
  return post;
}
