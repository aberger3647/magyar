import { isDemoMode } from "@/lib/demo";

const STRAPI_URL =
  import.meta.env.VITE_STRAPI_URL ?? "https://strapi.alexberger.dev";

type StrapiListResponse<T> = {
  data: T[];
  meta?: { pagination?: { page: number; pageSize: number; total: number } };
};

export type StrapiPost = {
  id: number;
  documentId: string;
  title: string;
  slug: string;
  excerpt: string | null;
  body: string;
  publishedAt: string;
  createdAt: string;
  updatedAt: string;
};

const demoPosts: StrapiPost[] = [
  {
    id: 1,
    documentId: "demo-daily-practice",
    title: "A five-minute Hungarian study session",
    slug: "daily-practice",
    excerpt: "A short routine for practicing a verb, a phrase, and a grammar rule.",
    body: [
      "## Try a verb",
      "Start with **látni** (to see). Practice *látok* (I see), *látsz* (you see), and *lát* (he or she sees).",
      "## Say a phrase",
      "Try saying **Jó reggelt!** (Good morning!) out loud.",
      "## Review a rule",
      "Open the vowel harmony lesson and look at how suffixes change depending on the vowels in a word.",
      "Repeat the routine with a different verb or phrase tomorrow.",
    ].join("\n\n"),
    publishedAt: "2026-01-01T00:00:00Z",
    createdAt: "2026-01-01T00:00:00Z",
    updatedAt: "2026-01-01T00:00:00Z",
  },
];

async function strapiFetch<T>(path: string): Promise<T> {
  const res = await fetch(`${STRAPI_URL}${path}`);
  if (!res.ok) {
    throw new Error(`Strapi ${res.status}: ${await res.text()}`);
  }
  return res.json() as Promise<T>;
}

export async function listPosts(): Promise<StrapiPost[]> {
  if (isDemoMode) return demoPosts;
  const json = await strapiFetch<StrapiListResponse<StrapiPost>>(
    "/api/posts?sort=publishedAt:desc&pagination[pageSize]=100",
  );
  return json.data;
}

export async function getPostBySlug(slug: string): Promise<StrapiPost | null> {
  if (isDemoMode) return demoPosts.find((post) => post.slug === slug) ?? null;
  const json = await strapiFetch<StrapiListResponse<StrapiPost>>(
    `/api/posts?filters[slug][$eq]=${encodeURIComponent(slug)}&pagination[pageSize]=1`,
  );
  return json.data[0] ?? null;
}
