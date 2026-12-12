export type GrammarLesson = {
  group: string;
  title: string;
  description: string;
  to: string;
};

export const grammarLessons: GrammarLesson[] = [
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
];
