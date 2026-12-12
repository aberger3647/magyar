import { createContext, useContext } from "react";
import { readLocalItem, writeLocalItem } from "@/lib/localStorage";
import { findGrammarLesson, type GrammarLesson } from "./lessons";

export const lastLessonKey = "magyar.lastLesson";
export const completedLessonsKey = "magyar.completedLessons";

function readCompleted(raw: string | null | undefined) {
  const completed = new Set<string>();
  if (!raw) return completed;

  let paths: unknown;
  try {
    paths = JSON.parse(raw);
  } catch {
    return completed;
  }
  if (Array.isArray(paths)) {
    for (const path of paths) {
      const lesson = findGrammarLesson(path);
      if (lesson) completed.add(lesson.to);
    }
  }
  return completed;
}

type Progress = {
  last: GrammarLesson | undefined;
  completed: ReadonlySet<string>;
  temporary: boolean;
};

export function loadLessonProgress(): Progress {
  const last = readLocalItem(lastLessonKey);
  const completed = readLocalItem(completedLessonsKey);
  return {
    last: findGrammarLesson(last),
    completed: readCompleted(completed),
    temporary: last === undefined || completed === undefined,
  };
}

export function applyStorageUpdate(current: Progress, updated: Progress): Progress {
  // A failed read is not a reset. Ignore queued events after switching to
  // in-memory study so they cannot overwrite this tab's unsaved actions.
  if (current.temporary) return current;
  return updated.temporary ? { ...current, temporary: true } : updated;
}

export function saveLessonVisit(lesson: GrammarLesson) {
  const last = readLocalItem(lastLessonKey);
  if (last === undefined) return false;
  return last === lesson.to || writeLocalItem(lastLessonKey, lesson.to);
}

export function toggleLessonCompletion(
  progress: Progress,
  lesson: GrammarLesson,
): Progress {
  // Another tab may have saved since render. Apply the action the learner saw
  // (mark or undo) to the latest list, even before the storage event arrives.
  const raw = progress.temporary ? undefined : readLocalItem(completedLessonsKey);
  const completed =
    raw === undefined ? new Set(progress.completed) : readCompleted(raw);
  const undo = progress.completed.has(lesson.to);
  if (undo !== completed.has(lesson.to)) return { ...progress, completed };
  if (undo) completed.delete(lesson.to);
  else completed.add(lesson.to);
  const temporary =
    raw === undefined ||
    !writeLocalItem(completedLessonsKey, JSON.stringify([...completed]));
  return { ...progress, completed, temporary };
}

type LessonStudy = Progress & {
  visit: (lesson: GrammarLesson) => void;
  toggleComplete: (lesson: GrammarLesson) => void;
};

export const LessonProgressContext = createContext<LessonStudy | null>(null);

export function useLessonProgress() {
  const study = useContext(LessonProgressContext);
  if (!study) throw new Error("Missing LessonProgressProvider");
  return study;
}
