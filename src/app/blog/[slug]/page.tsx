import { notFound } from "next/navigation";
import Image from "next/image";
import WhatsAppShareButton from "./share-button";

const MOCK_POSTS = [
  {
    slug: "5-best-compound-lifts",
    title: "5 Best Compound Lifts for Building Strength",
    author: "Mukesh Yadav",
    category: "Strength",
    tags: ["barbell", "powerlifting", "beginner"],
    coverImage: "https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=1200&q=80",
    publishedAt: "2026-04-10",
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
];

function formatDate(dateStr: string) {
  return new Date(dateStr).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

function renderBody(body: string) {
  return body.split("\n\n").map((block, i) => {
    if (block.startsWith("## ")) {
      return (
        <h2 key={i} className="text-2xl font-semibold mt-8 mb-3 text-zinc-900 dark:text-zinc-100">
          {block.slice(3)}
        </h2>
      );
    }
    if (block === "---") {
      return <hr key={i} className="my-8 border-zinc-200 dark:border-zinc-700" />;
    }
    return (
      <p key={i} className="text-zinc-700 dark:text-zinc-300 leading-7">
        {block}
      </p>
    );
  });
}

export default async function BlogPostPage(props: PageProps<"/blog/[slug]">) {
  const { slug } = await props.params;
  const post = MOCK_POSTS.find((p) => p.slug === slug);

  if (!post) notFound();

  return (
    <article className="max-w-2xl mx-auto px-4 py-12">
      <div className="mb-4 flex items-center gap-2 text-sm text-zinc-500 dark:text-zinc-400">
        <span className="rounded-full bg-zinc-100 dark:bg-zinc-800 px-3 py-1 font-medium text-zinc-700 dark:text-zinc-300">
          {post.category}
        </span>
        <span>·</span>
        <time dateTime={post.publishedAt}>{formatDate(post.publishedAt)}</time>
      </div>

      <h1 className="text-4xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50 mb-4">
        {post.title}
      </h1>

      <p className="text-zinc-500 dark:text-zinc-400 mb-8">By {post.author}</p>

      <div className="relative w-full aspect-video rounded-xl overflow-hidden mb-10">
        <Image
          src={post.coverImage}
          alt={post.title}
          fill
          className="object-cover"
          priority
        />
      </div>

      <div className="flex flex-col gap-5">{renderBody(post.body)}</div>

      <div className="mt-10 flex flex-wrap gap-2">
        {post.tags.map((tag) => (
          <span
            key={tag}
            className="rounded-full border border-zinc-200 dark:border-zinc-700 px-3 py-1 text-xs text-zinc-500 dark:text-zinc-400"
          >
            #{tag}
          </span>
        ))}
      </div>

      <div className="mt-8 pt-8 border-t border-zinc-200 dark:border-zinc-700">
        <WhatsAppShareButton title={post.title} />
      </div>
    </article>
  );
}
