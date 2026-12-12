export const grammarLessons = [
  {
    group: "Sounds",
    title: "Alphabet",
    description: "Hungarian alphabet and pronunciation basics.",
    to: "/grammar/alphabet",
  },
  {
    group: "Sounds",
    title: "Vowel Harmony",
    description: "Back/front vowels and harmony rules for suffixes.",
    to: "/grammar/vowel-harmony",
  },
  {
    group: "Verbs",
    title: "Present Tense",
    description: "Present indefinite conjugation of regular verbs by vowel harmony.",
    to: "/grammar/present-tense",
  },
  {
    group: "Verbs",
    title: "Past Tense",
    description: "Past indefinite conjugation of regular verbs by vowel harmony.",
    to: "/grammar/past-tense",
  },
  {
    group: "Verbs",
    title: "Future Tense",
    description: "Future with fog + infinitive and lesz for states.",
    to: "/grammar/future-tense",
  },
  {
    group: "Numbers and time",
    title: "Numbers",
    description: "Core numbers and common counting patterns.",
    to: "/grammar/numbers",
  },
  {
    group: "Numbers and time",
    title: "Telling Time",
    description: "Quarters of the hour, the next-hour rule, and minutes with múlt / múlva.",
    to: "/grammar/telling-time",
  },
  {
    group: "Nouns and cases",
    title: "Possessives",
    description: "How Hungarian shows ownership with suffixes.",
    to: "/grammar/possessives",
  },
  {
    group: "Nouns and cases",
    title: "Accusative Case",
    description: "How to mark direct objects with -t.",
    to: "/grammar/accusative",
  },
  {
    group: "Nouns and cases",
    title: "Instrumental Case",
    description: "How Hungarian expresses \"with\" using -val/-vel.",
    to: "/grammar/instrumental",
  },
  {
    group: "Nouns and cases",
    title: "Location",
    description: "Suffixes for hol? (where) and hova? (where to).",
    to: "/grammar/location",
  },
  {
    group: "Verbs",
    title: "-ik Verbs",
    description: "Special verb class with unique singular conjugation endings.",
    to: "/grammar/ik-verbs",
  },
] as const;

export type GrammarLesson = (typeof grammarLessons)[number];

// Decode once. Only fold ASCII lesson slugs, leaving other routes untouched.
export function normalizeGrammarPath(pathname: string) {
  let path: string;
  try {
    path = decodeURI(pathname);
  } catch {
    return pathname;
  }
  if (!/^\/grammar(?:\/[a-z-]+)?\/*$/i.test(path)) return pathname;
  path = path.toLowerCase().replace(/\/+$/, "");
  return path === "/grammar/phonetics" ? "/grammar/alphabet" : path;
}

export function findGrammarLesson(pathname: unknown) {
  if (typeof pathname !== "string") return undefined;
  const path = normalizeGrammarPath(pathname);
  return grammarLessons.find((lesson) => lesson.to === path);
}

// Visit each other lesson once, wrapping past the end of the course.
export function nextUnfinishedLesson(
  completed: ReadonlySet<string>,
  after?: GrammarLesson,
) {
  const start = grammarLessons.findIndex((lesson) => lesson.to === after?.to);
  const total = grammarLessons.length;
  for (let step = 1; step <= total; step++) {
    const index = (start + step) % total;
    if (index === start) break;
    const lesson = grammarLessons[index];
    if (!completed.has(lesson.to)) return lesson;
  }
}
