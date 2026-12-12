import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  BookOpen,
  PencilLine,
  ArrowUpRight,
  ArrowRight,
  Layers,
  MessagesSquare,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { listPosts, type StrapiPost } from "@/lib/strapi";
import { SearchTrigger } from "@/components/SearchDialog";

type Section = {
  title: string;
  description: string;
  to: string;
  icon: typeof BookOpen;
  color: string;
};

const sections: Section[] = [
  {
    title: "Grammar",
    description: "Explore Hungarian sounds, endings, and sentence structure.",
    to: "/grammar",
    icon: BookOpen,
    color: "bg-[#d9eee4] text-[#22654e]",
  },
  {
    title: "Conjugator",
    description: "Practice verb forms in the present and past tense.",
    to: "/conjugator",
    icon: PencilLine,
    color: "bg-[#ffe1d4] text-[#b84627]",
  },
  {
    title: "Flash Cards",
    description: "Review vocabulary with spaced repetition.",
    to: "/flash-cards",
    icon: Layers,
    color: "bg-[#ffedbb] text-[#92600c]",
  },
  {
    title: "Phrasebook",
    description: "Find useful phrases for everyday conversations.",
    to: "/phrasebook",
    icon: MessagesSquare,
    color: "bg-[#e1e8fc] text-[#425e9f]",
  },
];

function formatDate(iso: string) {
  try {
    return new Intl.DateTimeFormat(undefined, { dateStyle: "medium" }).format(
      new Date(iso),
    );
  } catch {
    return null;
  }
}

export const Home = () => {
  const [recentPosts, setRecentPosts] = useState<StrapiPost[] | null>(null);
  const [postsError, setPostsError] = useState(false);
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    let cancelled = false;
    listPosts()
      .then((data) => {
        if (!cancelled) {
          setPostsError(false);
          setRecentPosts(data.slice(0, 3));
        }
      })
      .catch(() => {
        if (!cancelled) {
          setPostsError(true);
          setRecentPosts([]);
        }
      });
    return () => {
      cancelled = true;
    };
  }, [retryCount]);

  const handleRetryPosts = () => {
    setPostsError(false);
    setRecentPosts(null);
    setRetryCount((count) => count + 1);
  };

  return (
    <div className="mx-auto w-full max-w-6xl space-y-9 pb-12 sm:space-y-11 sm:pt-4 lg:px-4">
      <section className="relative isolate overflow-hidden rounded-3xl bg-[#fff2da] text-[#183c35] md:flex md:min-h-72 md:items-center lg:min-h-80">
        <div className="relative z-10 px-6 pt-7 sm:px-10 md:w-[54%] md:py-10 lg:px-12">
          <h1 className="font-display text-[clamp(2rem,6vw,4rem)] leading-[1.1] font-semibold tracking-[-0.05em]">
            Learn <span lang="hu" className="text-[#b84026]">Magyar</span>
          </h1>
          <p className="mt-3 text-base text-[#43564a] lg:text-lg">
            Build your Hungarian, one day at a time.
          </p>
          <SearchTrigger size="hero" className="mt-6 h-auto min-h-12 max-w-md py-2 border-[#d7c7aa] bg-white text-sm text-[#485954] shadow-sm hover:bg-[#fffcf6] lg:text-base max-lg:[&_kbd]:hidden [&_kbd]:border-[#dddcd3] [&_kbd]:bg-[#f6f6f1] [&_kbd]:text-[#485954]" />
        </div>
        <img
          src="/budapest.svg"
          alt=""
          width="720"
          height="340"
          className="w-full [mask-image:linear-gradient(transparent,black_22%)] md:absolute md:inset-y-0 md:right-0 md:h-full md:w-[60%] md:object-cover md:object-right md:[mask-image:linear-gradient(to_right,transparent,black_30%)]"
        />
      </section>

      <section aria-labelledby="study-tools">
        <h2 id="study-tools" className="mb-5 font-display text-3xl font-semibold tracking-tight">Study tools</h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4 lg:gap-5">
          {sections.map(({ title, description, to, icon: Icon, color }) => (
            <Link
              key={to}
              to={to}
              className="group grid grid-cols-[auto_1fr_auto] items-center gap-x-4 rounded-2xl border bg-card p-4 shadow-xs transition-[box-shadow,border-color] hover:border-primary/50 hover:shadow-md focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none sm:grid-cols-[1fr_auto] sm:content-start sm:p-6"
            >
              <span className={`row-span-2 grid size-12 place-items-center rounded-2xl sm:row-span-1 ${color}`}>
                <Icon className="size-6" strokeWidth={1.8} aria-hidden="true" />
              </span>
              <ArrowUpRight className="col-start-3 row-span-2 row-start-1 size-5 text-muted-foreground group-hover:text-primary sm:col-start-2 sm:row-span-1 sm:self-start" aria-hidden="true" />
              <h3 className="text-xl font-bold tracking-tight sm:col-span-2 sm:mt-5">{title}</h3>
              <p className="mt-1 text-sm leading-relaxed text-muted-foreground sm:col-span-2">{description}</p>
            </Link>
          ))}
        </div>
      </section>

      <section className="flex flex-col gap-3">
        <div className="flex items-center justify-between border-b pb-4">
          <h2 className="font-display text-3xl font-semibold tracking-tight">From the blog</h2>
          <Link to="/blog" className="inline-flex min-h-9 items-center gap-2 rounded-md text-sm font-semibold text-primary hover:underline focus-visible:ring-2 focus-visible:ring-ring">
            All posts <ArrowRight className="size-4" aria-hidden="true" />
          </Link>
        </div>
        {recentPosts === null && !postsError && (
          <p className="text-sm text-muted-foreground">Loading…</p>
        )}
        {postsError && (
          <div role="alert" className="flex flex-wrap items-center gap-3 text-sm">
            <p className="text-destructive">Could not load recent posts.</p>
            <Button type="button" variant="outline" size="sm" onClick={handleRetryPosts}>
              Retry
            </Button>
          </div>
        )}
        {recentPosts && recentPosts.length === 0 && !postsError && (
          <p className="text-sm text-muted-foreground">No posts yet.</p>
        )}
        {recentPosts && recentPosts.length > 0 && (
          <ul className="divide-y divide-border">
            {recentPosts.map((post) => {
              const date = formatDate(post.publishedAt);
              return (
                <li key={post.documentId}>
                  <Link
                    to={`/blog/${post.slug}`}
                    className="group flex flex-col gap-1 rounded-md py-4 outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <div className="flex items-baseline justify-between gap-4">
                      <h3 className="text-base font-semibold text-foreground group-hover:text-primary">
                        {post.title}
                      </h3>
                      {date && (
                        <time
                          dateTime={post.publishedAt}
                          className="shrink-0 text-xs text-muted-foreground"
                        >
                          {date}
                        </time>
                      )}
                    </div>
                    {post.excerpt && (
                      <p className="line-clamp-2 text-sm leading-relaxed text-muted-foreground">
                        {post.excerpt}
                      </p>
                    )}
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
};
