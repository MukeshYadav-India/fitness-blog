import { notFound } from "next/navigation";
import Image from "next/image";
import WhatsAppShareButton from "./share-button";
import { getPostBySlugFromAll } from "@/lib/posts";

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
  const post = await getPostBySlugFromAll(slug);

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
