import assert from "node:assert/strict";
import test from "node:test";

import {
  findGrammarLesson,
  grammarLessons,
  nextUnfinishedLesson,
} from "../src/components/grammar/lessons.ts";

test("each saved lesson path resumes the same lesson", () => {
  for (const lesson of grammarLessons) {
    assert.equal(findGrammarLesson(lesson.to), lesson);
  }
});

test("lesson route variants select the canonical path for resume", () => {
  for (const path of [
    "/grammar/Past-Tense/",
    "/grammar/past-tense//",
    "/grammar/%70ast-tense",
  ]) {
    const lesson = findGrammarLesson(path);
    assert.equal(lesson?.to, "/grammar/past-tense", path);
  }
});

test("the phonetics alias selects Alphabet", () => {
  assert.equal(
    findGrammarLesson("/grammar/phonetics")?.to,
    "/grammar/alphabet",
  );
});

test("missing, stale or malformed paths do not count as a visited lesson", () => {
  for (const path of [
    null,
    "/grammar/removed",
    "/grammar/%",
    "/grammar/past-tense/extra",
    "/grammar/ik-verbs%2F",
    "/grammar/iK-verbs",
    "/grammar/%2570ast-tense",
  ]) {
    assert.equal(findGrammarLesson(path), undefined);
  }
});

test("case, encoded letters and trailing slashes preserve each lesson's identity", () => {
  const routes = [
    ...grammarLessons.map((lesson) => ({ route: lesson.to, lesson })),
    { route: "/grammar/phonetics", lesson: grammarLessons[0] },
  ];
  for (const { route, lesson } of routes) {
    for (const path of [route, route.toUpperCase()]) {
      for (let i = 0; i < path.length; i++) {
        if (path[i] === "/") continue;
        const code = "%" + path.charCodeAt(i).toString(16);
        const encoded = path.slice(0, i) + code + path.slice(i + 1);
        for (const suffix of ["", "/", "//"]) {
          assert.equal(findGrammarLesson(encoded + suffix), lesson, encoded + suffix);
        }
      }
    }
  }
});

test("every completion subset selects the first other gap in course order", () => {
  const paths = grammarLessons.map((lesson) => lesson.to);
  assert.equal(new Set(paths).size, paths.length);
  // Exhaust the current 12-lesson course. Keep this bounded as the course grows.
  const cases = Math.min(4096, 2 ** paths.length);
  for (let mask = 0; mask < cases; mask++) {
    const completed = new Set(paths.filter((_, i) => mask & (1 << i)));
    for (let i = -1; i < paths.length; i++) {
      const order = i < 0 ? paths : [...paths.slice(i + 1), ...paths.slice(0, i)];
      const expected = order.find((path) => !completed.has(path));
      const after = i < 0 ? undefined : { ...grammarLessons[i] };
      assert.equal(
        nextUnfinishedLesson(completed, after)?.to,
        expected,
        `mask=${mask}, after=${after?.to}`,
      );
    }
  }
});
