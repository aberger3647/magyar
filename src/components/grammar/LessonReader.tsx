import { useEffect, type ReactNode } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { grammarLessons } from "./lessons";

export function LessonReader({ children }: { children: ReactNode }) {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const index = Math.max(
    0,
    grammarLessons.findIndex((item) => item.to === pathname.replace(/\/$/, "")),
  );
  const lesson = grammarLessons[index];
  const previous = grammarLessons[index - 1];
  const next = grammarLessons[index + 1];
  useEffect(() => {
    localStorage.setItem("magyar.lastLesson", lesson.to);
  }, [lesson]);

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
            </option>
          ))}
        </select>
      </nav>
      {children}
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
