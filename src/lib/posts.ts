import { redis, REDIS_KEYS } from "./redis";

export type Post = {
  slug: string;
  title: string;
  author: string;
  category: string;
  tags: string[];
  coverImage: string;
  publishedAt: string;
  excerpt: string;
  body: string;
};

export const POSTS: Post[] = [
  {
    slug: "5-best-compound-lifts",
    title: "5 Best Compound Lifts for Building Strength",
    author: "Mukesh Yadav",
    category: "Strength",
    tags: ["barbell", "powerlifting", "beginner"],
    coverImage: "https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=1200&q=80",
    publishedAt: "2026-04-10",
    excerpt: "Compound lifts recruit multiple muscle groups at once, making them the most efficient movements for building overall strength and muscle mass.",
    body: `Compound lifts recruit multiple muscle groups at once, making them the most efficient movements for building overall strength and muscle mass.

## 1. Squat

The squat is the king of lower-body exercises. It works your quads, hamstrings, glutes, and core simultaneously. Start with bodyweight or a goblet squat before progressing to a barbell back squat.

## 2. Deadlift

The deadlift trains your entire posterior chain — hamstrings, glutes, erectors, and traps. Keep your spine neutral and drive through your heels.

## 3. Bench Press

The bench press is the premier upper-body push movement. It targets the chest, shoulders, and triceps. Control the descent and press explosively.

## 4. Overhead Press

Pressing overhead builds shoulder strength and stability that carries over to almost every other lift. Keep your core tight and avoid hyperextending your lower back.

## 5. Barbell Row

A horizontal pull to balance all that pressing. The barbell row builds a thick back and biceps while reinforcing good posture.

---

Programme these five movements 2–3 times per week, progressively adding weight, and you'll build a strong foundation for any fitness goal.`,
  },
  {
    slug: "hiit-vs-steady-state-cardio",
    title: "HIIT vs Steady-State Cardio: Which is Right for You?",
    author: "Mukesh Yadav",
    category: "Cardio",
    tags: ["hiit", "running", "fat loss"],
    coverImage: "https://images.unsplash.com/photo-1476480862126-209bfaa8edc8?w=1200&q=80",
    publishedAt: "2026-04-15",
    excerpt: "Both HIIT and steady-state cardio have their place in a well-rounded fitness plan. Here's how to choose the right one for your goals.",
    body: `Both HIIT and steady-state cardio have their place in a well-rounded fitness plan. Here's how to choose.

## What is HIIT?

High-Intensity Interval Training alternates short bursts of maximum effort with brief recovery periods. A typical session lasts 20–30 minutes.

**Pros:** Time-efficient, elevates metabolism post-workout, improves VO2 max quickly.
**Cons:** Hard on joints, requires adequate recovery time.

## What is Steady-State Cardio?

Steady-state means maintaining a consistent, moderate intensity for an extended period — think a 45-minute jog or bike ride.

**Pros:** Lower injury risk, easier to recover from, good for beginners.
**Cons:** Takes more time, body adapts quickly.

## The Verdict

Use HIIT when time is short and you want a metabolic boost. Use steady-state on recovery days or when you want to build aerobic base without taxing your nervous system. Most people benefit from a mix of both.`,
  },
  {
    slug: "nutrition-for-muscle-gain",
    title: "Nutrition for Muscle Gain: What to Eat and When",
    author: "Mukesh Yadav",
    category: "Nutrition",
    tags: ["protein", "bulking", "meal-timing"],
    coverImage: "https://images.unsplash.com/photo-1490645935967-10de6ba17061?w=1200&q=80",
    publishedAt: "2026-04-20",
    excerpt: "Building muscle isn't just about lifting — what you eat and when you eat it plays an equally important role in your progress.",
    body: `Building muscle isn't just about lifting — what you eat and when you eat it plays an equally important role in your progress.

## Protein: The Foundation

Aim for 1.6–2.2g of protein per kg of bodyweight daily. Spread it across 3–5 meals for optimal muscle protein synthesis. Good sources include chicken, eggs, fish, Greek yogurt, and legumes.

## Calorie Surplus

To gain muscle you need to eat slightly more than you burn — typically 200–300 kcal above maintenance. Too large a surplus leads to excess fat gain.

## Carbohydrates for Performance

Carbs fuel your workouts and replenish glycogen. Prioritise them around training — oats or fruit pre-workout, rice or potatoes post-workout.

## Pre and Post Workout Nutrition

- **Pre-workout (1–2 hrs before):** Protein + carbs — e.g. chicken and rice.
- **Post-workout (within 2 hrs):** Protein + carbs to kick off recovery — e.g. a protein shake with a banana.

---

Consistency with nutrition is as important as consistency in the gym. Track your intake for a few weeks to understand your baseline.`,
  },
];

export function getPostBySlug(slug: string): Post | undefined {
  return POSTS.find((p) => p.slug === slug);
}

export async function getAllPosts(): Promise<Post[]> {
  if (!redis) return POSTS;
  try {
    const raw = await redis.lrange(REDIS_KEYS.postsList, 0, -1);
    const redisPosts = raw as unknown as Post[];
    return [...redisPosts, ...POSTS];
  } catch {
    return POSTS;
  }
}

export async function getPostBySlugFromAll(slug: string): Promise<Post | undefined> {
  const staticPost = POSTS.find((p) => p.slug === slug);
  if (staticPost) return staticPost;
  if (!redis) return undefined;
  try {
    const raw = await redis.get(REDIS_KEYS.postBySlug(slug));
    if (!raw) return undefined;
    return raw as unknown as Post;
  } catch {
    return undefined;
  }
}
