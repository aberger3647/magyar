import { useEffect, useRef, type ReactNode } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { ArrowLeft, ArrowRight, Check, Undo2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  findGrammarLesson,
  grammarLessons,
  nextUnfinishedLesson,
} from "./lessons";
import { LessonProgress } from "./LessonProgress";
import { useLessonProgress } from "./useLessonProgress";

export function LessonReader({ children }: { children: ReactNode }) {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const lesson = findGrammarLesson(pathname);
  const { completed, visit, toggleComplete } = useLessonProgress();
  const visited = useRef<string | null>(null);
  useEffect(() => {
    // Replaying the effect must not retry a failed write or undo a storage reset.
    if (!lesson || visited.current === pathname) return;
    visited.current = pathname;
    visit(lesson);
  }, [lesson, pathname, visit]);

  if (!lesson) return children;
  const index = grammarLessons.indexOf(lesson);
  const previous = grammarLessons[index - 1];
  const next = grammarLessons[index + 1];
  const isComplete = completed.has(lesson.to);
  const unfinished = nextUnfinishedLesson(completed, lesson);

  return (
    <article className="w-full max-w-4xl space-y-8 wrap-break-word [&_h1]:font-display">
      <nav
        className="flex flex-wrap items-center justify-between gap-3 border-b pb-5 text-sm font-semibold text-primary"
        aria-label="Grammar"
      >
        <Link to="/grammar" className="flex items-center gap-2">
          <ArrowLeft size={16} />
          All lessons
        </Link>
        <select
          aria-label="Select lesson"
          value={lesson.to}
          onChange={(event) => navigate(event.target.value)}
          className="max-w-full rounded-lg border bg-card px-3 py-2"
        >
          {grammarLessons.map((item, i) => (
            <option key={item.to} value={item.to}>
              {i + 1}. {item.title}
              {completed.has(item.to) && " · Complete"}
            </option>
          ))}
        </select>
      </nav>
      {children}
      <section
        aria-label="Lesson progress"
        className="space-y-4 rounded-2xl bg-accent p-5"
      >
        <LessonProgress />
        <div className="flex flex-wrap items-center justify-between gap-4">
          <Button
            type="button"
            size="lg"
            variant={isComplete ? "outline" : "default"}
            onClick={() => toggleComplete(lesson)}
          >
            {isComplete ? <Undo2 aria-hidden="true" /> : <Check aria-hidden="true" />}
            {isComplete ? "Undo completion" : "Mark complete"}
          </Button>
          {unfinished && (
            <Link
              to={unfinished.to}
              className="flex items-center gap-2 text-sm font-bold text-primary hover:underline"
            >
              Next unfinished · {unfinished.title}
              <ArrowRight size={17} aria-hidden="true" />
            </Link>
          )}
          {isComplete && !unfinished && (
            <Link
              to="/"
              className="text-sm font-bold text-primary hover:underline"
            >
              Back to study home
            </Link>
          )}
        </div>
      </section>
      <nav
        aria-label="Adjacent lessons"
        className="flex justify-between gap-3 border-t py-6 text-sm font-semibold text-primary"
      >
        {previous && (
          <Link to={previous.to} className="flex items-center gap-2">
            <ArrowLeft size={16} />
            {previous.title}
          </Link>
        )}
        <Link
          to={next?.to ?? "/grammar"}
          className="ml-auto flex items-center gap-2 text-right"
        >
          {next?.title ?? "All lessons"}
          <ArrowRight size={16} />
        </Link>
      </nav>
    </article>
  );
}
