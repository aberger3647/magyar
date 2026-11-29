import assert from "node:assert/strict";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { createServer } from "vite";

test("offline demo ignores configured services and serves a local blog post", async (t) => {
  process.env.VITE_DEMO_MODE = "true";
  process.env.VITE_SUPABASE_URL = "http://127.0.0.1:9";
  process.env.VITE_SUPABASE_ANON_KEY = "demo-synthetic-key";
  process.env.VITE_STRAPI_URL = "http://127.0.0.1:9";

  const fetch = t.mock.method(globalThis, "fetch", async () => {
    throw new Error("The offline demo must not fetch data from a service");
  });
  const server = await createServer({
    envDir: fileURLToPath(new URL("./fixtures", import.meta.url)),
    server: { middlewareMode: true, hmr: false },
    appType: "custom",
    logLevel: "silent",
  });
  t.after(() => server.close());

  const blog = await server.ssrLoadModule("/src/lib/strapi.ts");
  const supabase = await server.ssrLoadModule("/src/lib/supabase.ts");

  assert.equal(supabase.isSupabaseConfigured(), false);
  assert.throws(() => supabase.getSupabaseClient(), /requires VITE_SUPABASE_URL/);

  const posts = await blog.listPosts();
  assert.equal(posts.length, 1);
  assert.equal(posts[0].title, "A five-minute Hungarian study session");
  assert.deepEqual(await blog.getPostBySlug(posts[0].slug), posts[0]);
  assert.equal(await blog.getPostBySlug("missing-post"), null);
  assert.equal(fetch.mock.callCount(), 0);
});
