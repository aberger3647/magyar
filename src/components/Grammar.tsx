import { useState } from "react";
import { PageTitle } from "./PageTitle";
import { GrammarLessonLinks } from "./grammar/GrammarLessonLinks";
import { grammarLessons } from "./grammar/lessons";

const topics = ["", ...new Set(grammarLessons.map((lesson) => lesson.group))];

export function Grammar() {
  const [topic, setTopic] = useState("");
  return (
    <div className="w-full max-w-3xl space-y-6">
      <PageTitle title="Grammar" />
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
