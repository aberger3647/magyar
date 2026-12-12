import { ChevronRight } from "lucide-react";
import { NavLink, useLocation, useNavigate } from "react-router-dom";
import { cn } from "@/lib/utils";
import { grammarLessons } from "./lessons";

type GrammarLessonLinksProps = {
  compact?: boolean;
  vertical?: boolean;
};

const baseLinkClass =
  "rounded-md px-3 py-2 transition-colors hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background focus-visible:outline-none";

const selectClassName = cn(
  "border-input h-9 w-full min-w-0 rounded-md border bg-transparent px-3 py-1 text-base shadow-xs transition-[color,box-shadow] outline-none md:text-sm",
  "focus-visible:border-ring focus-visible:ring-ring focus-visible:ring-2 focus-visible:ring-offset-1 focus-visible:ring-offset-background",
);

export const GrammarLessonLinks = ({
  compact = false,
  vertical = false,
}: GrammarLessonLinksProps) => {
  const location = useLocation();
  const navigate = useNavigate();

  if (compact && vertical) {
    return (
      <>
        <select
          className={cn(selectClassName, "md:hidden")}
          value={location.pathname}
          onChange={(e) => navigate(e.target.value)}
          aria-label="Select lesson"
        >
          {grammarLessons.map((lesson) => (
            <option key={lesson.to} value={lesson.to}>
              {lesson.title}
            </option>
          ))}
        </select>
        <div className="hidden flex-col gap-1 md:flex">
          {grammarLessons.map((lesson) => (
            <NavLink
              key={lesson.to}
              to={lesson.to}
              className={({ isActive }) =>
                `${baseLinkClass} text-sm font-medium ${
                  isActive ? "bg-muted text-foreground" : "text-muted-foreground"
                }`
              }
            >
              {lesson.title}
            </NavLink>
          ))}
        </div>
      </>
    );
  }

  if (compact) {
    return (
      <div className="flex flex-wrap gap-2">
        {grammarLessons.map((lesson) => (
          <NavLink
            key={lesson.to}
            to={lesson.to}
            className={({ isActive }) =>
              `${baseLinkClass} text-sm font-medium ${
                isActive ? "bg-muted text-foreground" : "text-muted-foreground"
              }`
            }
          >
            {lesson.title}
          </NavLink>
        ))}
      </div>
    );
  }

  return (
    <div className="grid gap-3 sm:grid-cols-2">
      {grammarLessons.map((lesson, index) => (
        <NavLink
          key={lesson.to}
          to={lesson.to}
          className="grid grid-cols-[auto_1fr_auto] items-center gap-x-4 rounded-2xl border bg-card p-4 shadow-xs transition-colors hover:border-primary/50 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background focus-visible:outline-none"
        >
          <span aria-hidden="true" className="row-span-2 grid size-10 place-items-center rounded-xl bg-accent font-semibold text-primary tabular-nums">
            {String(index + 1).padStart(2, "0")}
          </span>
          <h2 className="font-semibold">{lesson.title}</h2>
          <ChevronRight aria-hidden="true" className="row-span-2 size-4 text-muted-foreground" />
          <p className="text-sm text-muted-foreground">{lesson.description}</p>
        </NavLink>
      ))}
    </div>
  );
};
