import { useCallback, useEffect, useState, type ReactNode } from "react";
import { grammarLessons, type GrammarLesson } from "./lessons";
import {
  applyStorageUpdate,
  completedLessonsKey,
  lastLessonKey,
  LessonProgressContext,
  loadLessonProgress,
  saveLessonVisit,
  toggleLessonCompletion,
  useLessonProgress,
} from "./useLessonProgress";

export function LessonProgressProvider({ children }: { children: ReactNode }) {
  const [progress, setProgress] = useState(loadLessonProgress);
  const { temporary } = progress;

  // Keep the in-memory copy across routes if the browser refuses a read or write.
  const visit = useCallback(
    (lesson: GrammarLesson) => {
      const inMemory = temporary || !saveLessonVisit(lesson);
      setProgress((current) =>
        current.last === lesson && current.temporary === inMemory
          ? current
          : { ...current, last: lesson, temporary: inMemory },
      );
    },
    [temporary],
  );

  function toggleComplete(lesson: GrammarLesson) {
    setProgress(toggleLessonCompletion(progress, lesson));
  }

  useEffect(() => {
    if (temporary) return;
    function refresh(event: StorageEvent) {
      if (
        event.key === null ||
        event.key === lastLessonKey ||
        event.key === completedLessonsKey
      ) {
        const updated = loadLessonProgress();
        setProgress((current) => applyStorageUpdate(current, updated));
      }
    }
    window.addEventListener("storage", refresh);
    return () => window.removeEventListener("storage", refresh);
  }, [temporary]);

  return (
    <LessonProgressContext.Provider
      value={{ ...progress, visit, toggleComplete }}
    >
      {children}
    </LessonProgressContext.Provider>
  );
}

export function LessonProgress() {
  const { completed, temporary } = useLessonProgress();
  const total = grammarLessons.length;
  return (
    <div className="space-y-2 text-sm">
      <p role="status" className="font-semibold tabular-nums">
        {completed.size === total
          ? `All ${total} lessons complete`
          : `${completed.size} of ${total} lessons complete`}
      </p>
      <progress
        aria-label="Grammar lessons completed"
        value={completed.size}
        max={total}
        className="block h-2 w-full accent-current"
      />
      {temporary && (
        <p role="status">
          Storage unavailable. New progress stays in this tab until you reload.
        </p>
      )}
    </div>
  );
}
