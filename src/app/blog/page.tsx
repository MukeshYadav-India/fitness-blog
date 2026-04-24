import Link from "next/link";
import Image from "next/image";
import { getAllPosts } from "@/lib/posts";

function formatDate(dateStr: string) {
  return new Date(dateStr).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

export default async function BlogPage() {
  const posts = await getAllPosts();

  return (
    <main className="max-w-3xl mx-auto px-4 py-12">
      <h1 className="text-4xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50 mb-2">
        Fitness Blog
      </h1>
      <p className="text-zinc-500 dark:text-zinc-400 mb-10">
        Strength, cardio, and nutrition — by Mukesh Yadav
      </p>

      <div className="flex flex-col gap-10">
        {posts.map((post) => (
          <Link
            key={post.slug}
            href={`/blog/${post.slug}`}
            className="group flex flex-col sm:flex-row gap-6 rounded-2xl border border-zinc-200 dark:border-zinc-800 p-4 transition-colors hover:border-zinc-400 dark:hover:border-zinc-600"
          >
            <div className="relative w-full sm:w-48 h-40 shrink-0 rounded-xl overflow-hidden">
              <Image
                src={post.coverImage}
                alt={post.title}
                fill
                className="object-cover transition-transform group-hover:scale-105"
              />
            </div>

            <div className="flex flex-col justify-between gap-3">
              <div>
                <div className="flex items-center gap-2 text-xs text-zinc-500 dark:text-zinc-400 mb-2">
                  <span className="rounded-full bg-zinc-100 dark:bg-zinc-800 px-2.5 py-0.5 font-medium text-zinc-700 dark:text-zinc-300">
                    {post.category}
                  </span>
                  <span>·</span>
                  <time dateTime={post.publishedAt}>{formatDate(post.publishedAt)}</time>
                </div>

                <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-50 leading-snug group-hover:underline">
                  {post.title}
                </h2>

                <p className="mt-2 text-sm text-zinc-500 dark:text-zinc-400 line-clamp-2">
                  {post.excerpt}
                </p>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {post.tags.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-full border border-zinc-200 dark:border-zinc-700 px-2.5 py-0.5 text-xs text-zinc-400 dark:text-zinc-500"
                  >
                    #{tag}
                  </span>
                ))}
              </div>
            </div>
          </Link>
        ))}
      </div>
    </main>
  );
}
