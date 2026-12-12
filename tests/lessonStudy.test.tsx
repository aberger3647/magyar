import assert from "node:assert/strict";
import test, { type TestContext } from "node:test";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { Grammar } from "../src/components/Grammar.tsx";
import { Home } from "../src/components/Home.tsx";
import { LessonProgressProvider } from "../src/components/grammar/LessonProgress.tsx";
import {
  findGrammarLesson,
  grammarLessons,
} from "../src/components/grammar/lessons.ts";
import {
  applyStorageUpdate,
  loadLessonProgress,
  saveLessonVisit,
  toggleLessonCompletion,
} from "../src/components/grammar/useLessonProgress.ts";

function storage(t: TestContext, initial: Record<string, string> = {}) {
  const data = new Map(Object.entries(initial));
  const localStorage = {
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => data.set(key, value),
  };
  const previous = Object.getOwnPropertyDescriptor(globalThis, "window");
  Object.defineProperty(globalThis, "window", {
    configurable: true,
    value: { localStorage },
  });
  t.after(() => {
    if (previous) Object.defineProperty(globalThis, "window", previous);
    else Reflect.deleteProperty(globalThis, "window");
  });
  return localStorage;
}

function render(path: string) {
  return renderToStaticMarkup(
    <MemoryRouter initialEntries={[path]}>
      <LessonProgressProvider>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/grammar/*" element={<Grammar />} />
        </Routes>
      </LessonProgressProvider>
    </MemoryRouter>,
  );
}

test("Home keeps a legacy visit separate from completion", (t) => {
  storage(t, { "magyar.lastLesson": "/grammar/Past-Tense/" });
  const home = render("/");
  assert.match(home, /href="\/grammar\/past-tense"[^>]*>Continue lesson/);
  assert.match(home, /0 of 12 lessons complete/);
});

test("reloading or revisiting a canonical lesson skips storage writes", (t) => {
  const store = storage(t, { "magyar.lastLesson": "/grammar/phonetics" });
  const write = t.mock.method(store, "setItem");
  const [alphabet, harmony] = grammarLessons;
  for (const lesson of [alphabet, alphabet, harmony, harmony, alphabet]) {
    assert.equal(saveLessonVisit(lesson), true);
    assert.equal(loadLessonProgress().last, lesson);
  }
  assert.deepEqual(write.mock.calls.map(({ arguments: args }) => args), [
    ["magyar.lastLesson", alphabet.to],
    ["magyar.lastLesson", harmony.to],
    ["magyar.lastLesson", alphabet.to],
  ]);
  t.mock.method(store, "getItem", () => { throw new Error("blocked"); });
  assert.equal(saveLessonVisit(harmony), false);
  assert.equal(write.mock.callCount(), 3);
});

test("the selected page, completion and adjacent links agree on a normalized route", (t) => {
  storage(t, { "magyar.completedLessons": '["/grammar/past-tense"]' });
  const reader = render("/GRAMMAR/%50ast-Tense//?review=1#examples");
  assert.match(reader, /<h1[^>]*>Past Tense<\/h1>/);
  assert.match(reader, /selected="">4\. Past Tense · Complete/);
  assert.match(reader, /Undo completion/);
  assert.match(reader, /href="\/grammar\/future-tense"[^>]*>Next unfinished/);
  assert.match(reader, /aria-label="Adjacent lessons".*href="\/grammar\/present-tense"/);
  const alias = render("/grammar/PHONETICS");
  assert.match(alias, /Alphabet and Pronunciation/);
  assert.match(alias, /selected="">1\. Alphabet/);
});

test("missing lessons offer the index and a way back to the saved lesson", (t) => {
  const store = storage(t, { "magyar.lastLesson": "/grammar/numbers" });
  const write = t.mock.method(store, "setItem");
  for (const path of ["/grammar/removed", "/grammar/past-tense/extra"]) {
    const page = render(path);
    assert.match(page, /Lesson not found/);
    assert.match(page, /href="\/"[^>]*>Back to study home/);
    assert.match(page, /href="\/grammar\/numbers"/);
    assert.doesNotMatch(page, /Select lesson|Mark complete/);
  }
  assert.doesNotMatch(render("/GrAmMaR//"), /Lesson not found/);
  assert.match(render("/"), /href="\/grammar\/numbers"[^>]*>Continue lesson/);
  assert.equal(write.mock.callCount(), 0);
});

test("each index entry opens its own content and reflects bounded progress", (t) => {
  const paths = grammarLessons.map(({ to }) => to);
  storage(t, {
    "magyar.completedLessons": JSON.stringify([
      ...paths, ...paths.map((path) => path.toUpperCase() + "/"),
      "/grammar/phonetics", "/grammar/removed", 1, null, {},
    ]),
  });
  const index = render("/grammar");
  assert.match(index, /All 12 lessons complete/);
  for (const [i, lesson] of grammarLessons.entries()) {
    assert.ok(index.includes(`href="${lesson.to}"`));
    const page = render(lesson.to);
    const title = i === 0 ? "Alphabet and Pronunciation" : lesson.title;
    assert.ok(page.includes(`>${title}</h1>`), lesson.to);
    assert.ok(page.includes(`selected="">${i + 1}. ${lesson.title} · Complete`));
    assert.doesNotMatch(page, /Next unfinished/);
  }
});

test("a stale visit or malformed completion list never invents progress", (t) => {
  const store = storage(t, { "magyar.lastLesson": "/grammar/removed" });
  for (const raw of [
    "{",
    "null",
    '{"lessons":12}',
    '[null,{},42,"/grammar/gone"]',
  ]) {
    store.setItem("magyar.completedLessons", raw);
    const home = render("/");
    assert.match(home, /href="\/grammar\/alphabet"[^>]*>Start lesson/);
    assert.match(home, /0 of 12 lessons complete/);
    assert.equal(store.getItem("magyar.completedLessons"), raw);
  }
});

test("Home suggests the first remaining lesson when the visit is missing", (t) => {
  storage(t, {
    "magyar.completedLessons": JSON.stringify([
      "/grammar/phonetics",
      "/grammar/past-tense",
    ]),
  });
  const home = render("/");
  assert.match(home, /2 of 12 lessons complete/);
  assert.match(home, /href="\/grammar\/vowel-harmony"[^>]*>Next unfinished lesson/);
  assert.doesNotMatch(home, /Revisit|Continue lesson/);
});

test("completing the alias updates the reader, index and Home after reload", (t) => {
  const store = storage(t, {
    "magyar.lastLesson": "/grammar/phonetics",
    "magyar.completedLessons": JSON.stringify([
      "/grammar/vowel-harmony",
      "/grammar/VOWEL-HARMONY/",
      "/grammar/old",
      5,
    ]),
  });
  const before = loadLessonProgress();
  assert.ok(before.last);
  assert.equal(before.completed.size, 1);
  toggleLessonCompletion(before, before.last);
  assert.deepEqual(JSON.parse(store.getItem("magyar.completedLessons")!), [
    "/grammar/vowel-harmony",
    "/grammar/alphabet",
  ]);
  const reader = render("/grammar/phonetics");
  assert.match(reader, /Alphabet and Pronunciation/);
  assert.match(reader, /selected="">1\. Alphabet · Complete/);
  assert.match(reader, /Undo completion/);
  assert.match(reader, /href="\/grammar\/present-tense"[^>]*>Next unfinished/);
  assert.match(reader, /href="\/grammar\/vowel-harmony"[^>]*>Vowel Harmony/);

  const index = render("/grammar");
  assert.equal(index.match(/>Complete<\/span>/g)?.length, 2);
  const home = render("/");
  assert.match(home, /2 of 12 lessons complete/);
  assert.match(home, /href="\/grammar\/present-tense"[^>]*>Next unfinished lesson/);
  assert.match(home, /href="\/grammar\/alphabet"[^>]*>Revisit Alphabet/);
});

test("the final lesson wraps to the first gap, then allows review and undo", (t) => {
  const paths = grammarLessons.map((lesson) => lesson.to);
  const last = "/grammar/ik-verbs";
  storage(t, {
    "magyar.lastLesson": last,
    "magyar.completedLessons": JSON.stringify(
      paths.filter((path) => path !== "/grammar/numbers"),
    ),
  });
  assert.match(
    render(last),
    /href="\/grammar\/numbers"[^>]*>Next unfinished/,
  );
  assert.match(
    render("/"),
    /href="\/grammar\/numbers"[^>]*>Next unfinished lesson/,
  );

  const numbers = findGrammarLesson("/grammar/numbers");
  assert.ok(numbers);
  toggleLessonCompletion(loadLessonProgress(), numbers);
  const home = render("/");
  assert.match(home, /All 12 lessons complete/);
  assert.match(home, /href="\/grammar\/ik-verbs"[^>]*>Revisit lesson/);
  const reader = render(last);
  assert.match(reader, /Back to study home/);
  assert.doesNotMatch(reader, /Next unfinished/);

  const all = loadLessonProgress();
  assert.ok(all.last);
  toggleLessonCompletion(all, all.last);
  assert.match(
    render("/"),
    /href="\/grammar\/ik-verbs"[^>]*>Continue lesson/,
  );
  const reopened = render(last);
  assert.match(reopened, /11 of 12 lessons complete/);
  assert.match(reopened, /Mark complete/);
  assert.doesNotMatch(reopened, /Next unfinished|Back to study home/);
});

test("blocked reads allow temporary study without overwriting unseen data", (t) => {
  const store = storage(t);
  t.mock.method(store, "getItem", () => {
    throw new Error("blocked");
  });
  const write = t.mock.method(store, "setItem");
  assert.match(render("/"), /Storage unavailable/);
  const updated = toggleLessonCompletion(loadLessonProgress(), grammarLessons[0]);
  assert.equal(updated.completed.size, 1);
  assert.equal(updated.temporary, true);
  assert.equal(write.mock.callCount(), 0);
});

test("an absent or throwing storage getter leaves the reader usable", (t) => {
  storage(t);
  Reflect.deleteProperty(window, "localStorage");
  assert.match(render("/"), /Storage unavailable/);
  Object.defineProperty(window, "localStorage", {
    get() { throw new Error("blocked"); },
  });
  const page = render("/grammar/phonetics");
  assert.match(page, /Storage unavailable/);
  assert.match(page, /Mark complete/);
  assert.match(page, /Next unfinished · Vowel Harmony/);
});

test("a failed write preserves prior completions and undo in memory", (t) => {
  const store = storage(t, { "magyar.completedLessons": '["/grammar/numbers"]' });
  t.mock.method(store, "setItem", () => {
    throw new Error("quota");
  });
  const updated = toggleLessonCompletion(loadLessonProgress(), grammarLessons[0]);
  assert.equal(updated.temporary, true);
  assert.equal(updated.completed.size, 2);
  const undone = toggleLessonCompletion(updated, grammarLessons[0]);
  assert.deepEqual([...undone.completed], ["/grammar/numbers"]);
});

test("marks and undos preserve another tab's changes before the storage event", (t) => {
  const store = storage(t);
  const write = t.mock.method(store, "setItem");
  const [alphabet, harmony] = grammarLessons;
  const first = loadLessonProgress();
  const second = loadLessonProgress();
  toggleLessonCompletion(first, alphabet);
  toggleLessonCompletion(second, harmony);
  const both = loadLessonProgress();
  assert.deepEqual(both.completed, new Set([alphabet.to, harmony.to]));

  // The stale tab still shows "Mark complete" for Alphabet.
  assert.deepEqual(toggleLessonCompletion(second, alphabet).completed, both.completed);
  assert.deepEqual(loadLessonProgress().completed, both.completed);
  assert.equal(write.mock.callCount(), 2);

  toggleLessonCompletion(both, alphabet);
  toggleLessonCompletion(both, harmony);
  assert.equal(toggleLessonCompletion(both, harmony).completed.size, 0);
  assert.equal(loadLessonProgress().completed.size, 0);
  assert.equal(write.mock.callCount(), 4);
});

test("losing read access while studying keeps known progress and skips writes", (t) => {
  const store = storage(t, { "magyar.completedLessons": '["/grammar/numbers"]' });
  const before = loadLessonProgress();
  t.mock.method(store, "getItem", () => {
    throw new Error("blocked");
  });
  const write = t.mock.method(store, "setItem");
  const updated = toggleLessonCompletion(before, grammarLessons[0]);
  assert.equal(updated.temporary, true);
  assert.deepEqual([...updated.completed], ["/grammar/numbers", "/grammar/alphabet"]);
  assert.equal(write.mock.callCount(), 0);
});

test("a storage event can clear saved progress but cannot erase temporary work", (t) => {
  const store = storage(t);
  const empty = loadLessonProgress();
  store.setItem("magyar.lastLesson", "/grammar/numbers");
  store.setItem("magyar.completedLessons", '["/grammar/numbers"]');
  const known = loadLessonProgress();
  assert.deepEqual(applyStorageUpdate(known, empty), empty);

  t.mock.method(store, "getItem", () => { throw new Error("blocked"); });
  const offline = applyStorageUpdate(known, loadLessonProgress());
  assert.deepEqual(offline, { ...known, temporary: true });
  const changed = toggleLessonCompletion(offline, grammarLessons[0]);
  assert.equal(changed.completed.size, 2);
  assert.deepEqual(applyStorageUpdate(changed, empty), changed);
});

test("all three-lesson tab snapshots preserve unrelated progress and write only changes", (t) => {
  const store = storage(t);
  const write = t.mock.method(store, "setItem");
  const lessons = grammarLessons.slice(0, 3);
  const paths = (mask: number) =>
    lessons.filter((_, i) => mask & (1 << i)).map(({ to }) => to);
  const key = "magyar.completedLessons";
  for (let seen = 0; seen < 8; seen++) {
    store.setItem(key, JSON.stringify(paths(seen)));
    const before = loadLessonProgress();
    for (let saved = 0; saved < 8; saved++) {
      for (const [i, lesson] of lessons.entries()) {
        store.setItem(key, JSON.stringify(paths(saved)));
        const writes = write.mock.callCount();
        const updated = toggleLessonCompletion(before, lesson);
        // The selected bit is the inverse of what was shown. Others come from disk.
        const bit = 1 << i;
        const expected = (saved & ~bit) | (~seen & bit);
        const trace = `seen=${seen}, saved=${saved}, click=${lesson.to}`;
        assert.deepEqual(updated.completed, new Set(paths(expected)), trace);
        assert.deepEqual(loadLessonProgress().completed, updated.completed, trace);
        assert.equal(write.mock.callCount() - writes, Number(expected !== saved), trace);
      }
    }
  }
});
