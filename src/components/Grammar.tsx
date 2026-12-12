import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { PageTitle } from "./PageTitle";
import { GrammarLessonLinks } from "./grammar/GrammarLessonLinks";
import { LessonProgress } from "./grammar/LessonProgress";
import {
  findGrammarLesson,
  grammarLessons,
  normalizeGrammarPath,
} from "./grammar/lessons";
import Alphabet from "./grammar/Alphabet";
import VowelHarmony from "./grammar/VowelHarmony";
import PresentTense from "./grammar/PresentTense";
import PastTense from "./grammar/PastTense";
import FutureTense from "./grammar/FutureTense";
import Numbers from "./grammar/Numbers";
import TellingTime from "./grammar/TellingTime";
import Possessives from "./grammar/Possessives";
import Accusative from "./grammar/Accusative";
import Instrumental from "./grammar/Instrumental";
import Location from "./grammar/Location";
import IkVerbs from "./grammar/IkVerbs";

const lessonPages = {
  "/grammar/alphabet": Alphabet,
  "/grammar/vowel-harmony": VowelHarmony,
  "/grammar/present-tense": PresentTense,
  "/grammar/past-tense": PastTense,
  "/grammar/future-tense": FutureTense,
  "/grammar/numbers": Numbers,
  "/grammar/telling-time": TellingTime,
  "/grammar/possessives": Possessives,
  "/grammar/accusative": Accusative,
  "/grammar/instrumental": Instrumental,
  "/grammar/location": Location,
  "/grammar/ik-verbs": IkVerbs,
};

const topics = ["", ...new Set(grammarLessons.map((lesson) => lesson.group))];

export function Grammar() {
  const { pathname } = useLocation();
  const lesson = findGrammarLesson(pathname);
  if (lesson) {
    const Page = lessonPages[lesson.to];
    return <Page />;
  }
  return <GrammarIndex missing={normalizeGrammarPath(pathname) !== "/grammar"} />;
}

function GrammarIndex({ missing }: { missing: boolean }) {
  const [topic, setTopic] = useState("");
  return (
    <div className="w-full max-w-3xl space-y-6">
      <PageTitle title="Grammar" />
      {missing && (
        <p role="status" className="text-center">
          Lesson not found. Choose another lesson below.{" "}
          <Link to="/" className="font-semibold text-primary underline">
            Back to study home
          </Link>
        </p>
      )}
      <LessonProgress />
      <div
        role="group"
        aria-label="Filter lessons"
        className="flex flex-wrap justify-center gap-2"
      >
        {topics.map((item) => (
          <button
            key={item}
            aria-pressed={item === topic}
            onClick={() => setTopic(item)}
            className="cursor-pointer rounded-full border bg-card px-4 py-2 text-sm font-semibold hover:border-primary aria-pressed:bg-primary aria-pressed:text-primary-foreground"
          >
            {item || "All lessons"}
          </button>
        ))}
      </div>
      <GrammarLessonLinks topic={topic} />
    </div>
  );
}
