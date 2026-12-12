import { ChevronRight } from "lucide-react";
import { Link } from "react-router-dom";
import { grammarLessons } from "./lessons";

export function GrammarLessonLinks({
  limit,
  topic,
}: {
  limit?: number;
  topic?: string;
}) {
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
                  <div className="font-bold">{title}</div>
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
