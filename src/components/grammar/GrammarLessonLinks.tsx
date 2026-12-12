import { ChevronRight, CircleCheck } from "lucide-react";
import { Link } from "react-router-dom";
import { grammarLessons } from "./lessons";
import { useLessonProgress } from "./useLessonProgress";

export function GrammarLessonLinks({
  limit,
  topic,
}: {
  limit?: number;
  topic?: string;
}) {
  const { completed } = useLessonProgress();
  return (
    <ol className="divide-y rounded-2xl border bg-card px-5">
      {grammarLessons.slice(0, limit).map(
        ({ title, description, to, group }, index) =>
          (!topic || topic === group) && (
            <li key={to}>
              <Link
                to={to}
                className="group flex items-center gap-4 py-4 hover:text-primary"
              >
                <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-muted text-sm font-bold text-primary tabular-nums">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <div className="flex-1">
                  <div className="flex flex-wrap items-center gap-x-3 font-bold">
                    {title}
                    {completed.has(to) && (
                      <span className="inline-flex items-center gap-1 text-sm text-primary">
                        <CircleCheck size={15} aria-hidden="true" />
                        Complete
                      </span>
                    )}
                  </div>
                  <p className="mt-0.5 text-sm text-muted-foreground">
                    {description}
                  </p>
                </div>
                <ChevronRight
                  size={18}
                  className="shrink-0 text-muted-foreground group-hover:text-primary"
                />
              </Link>
            </li>
          ),
      )}
    </ol>
  );
}
