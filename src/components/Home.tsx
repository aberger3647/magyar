import { useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  RefreshCw,
  Sunrise,
} from "lucide-react";
import { grammarLessons, nextUnfinishedLesson } from "./grammar/lessons";
import { GrammarLessonLinks } from "./grammar/GrammarLessonLinks";
import { LessonProgress } from "./grammar/LessonProgress";
import { useLessonProgress } from "./grammar/useLessonProgress";
import phrases from "@/assets/phrases.json";

const practice = [
  {
    title: "Flash Cards",
    subtitle: "Review vocabulary",
    to: "/flash-cards",
    art: "cards",
  },
  {
    title: "Conjugator",
    subtitle: "Practice verb forms",
    to: "/conjugator",
    art: "pencil",
  },
  {
    title: "Phrasebook",
    subtitle: "Everyday phrases",
    to: "/phrasebook",
    art: "chat",
  },
];

function PhraseOfTheDay() {
  const [offset, setOffset] = useState(0);
  const date = new Date();
  const day =
    Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86400000;
  const phrase = phrases[(day + offset) % phrases.length];
  return (
    <section className="flex flex-col rounded-2xl bg-[#fff0cc] p-6 text-[#463821] sm:p-7">
      <div className="flex items-center justify-between gap-2">
        <h2 className="flex items-center gap-2 text-sm font-bold">
          <Sunrise size={22} className="text-[#b4621f]" />
          {offset ? "Another phrase" : "Phrase of the day"}
        </h2>
        <button
          aria-label="Show another phrase"
          onClick={() => setOffset((offset + 1) % phrases.length)}
          className="grid size-9 cursor-pointer place-items-center rounded-full hover:bg-white/60"
        >
          <RefreshCw size={17} />
        </button>
      </div>
      <div aria-live="polite" className="my-auto py-6">
        <p
          lang="hu"
          className="font-display text-2xl font-semibold tracking-tight sm:text-[1.75rem]"
        >
          {phrase.hungarian}
        </p>
        <p className="mt-2 text-[#705a39]">{phrase.english}</p>
      </div>
      <Link
        to={"/phrasebook?q=" + encodeURIComponent(phrase.hungarian)}
        className="flex items-center gap-2 text-sm font-bold hover:underline"
      >
        Open in phrasebook <ArrowRight size={16} />
      </Link>
    </section>
  );
}

export function Home() {
  const { last, completed } = useLessonProgress();
  const resume = last && !completed.has(last.to) ? last : undefined;
  const unfinished = resume ?? nextUnfinishedLesson(completed, last);
  const lesson = unfinished ?? last ?? grammarLessons[0];
  let action = "Start lesson";
  if (!unfinished) action = "Revisit lesson";
  else if (resume) action = "Continue lesson";
  else if (completed.size) action = "Next unfinished lesson";
  const number = String(grammarLessons.indexOf(lesson) + 1).padStart(2, "0");
  const heading = "font-display text-[1.65rem] font-semibold tracking-tight";

  return (
    <div className="w-full space-y-8">
      <section className="relative isolate overflow-hidden rounded-[22px] bg-[#e0eee5] text-[#163e34]">
        <img
          src="/budapest.svg"
          alt=""
          className="w-full max-sm:absolute max-sm:bottom-0 sm:absolute sm:inset-y-0 sm:right-0 sm:h-full sm:w-[66%] sm:object-contain sm:object-bottom-right"
        />
        <div className="relative px-6 pt-7 pb-[48%] sm:w-[53%] sm:px-9 sm:py-10 xl:px-11 xl:py-12">
          <p className="flex items-center gap-2 text-xs font-bold tracking-[.13em] text-[#316759] uppercase">
            <BookOpen size={17} />
            Grammar · Lesson {number}
          </p>
          <h2 className="mt-4 font-display text-[clamp(2rem,3.2vw,3.1rem)] leading-[1.09] font-semibold tracking-[-.04em]">
            {number === "01" ? "The Hungarian alphabet" : lesson.title}
          </h2>
          <p className="mt-3 max-w-88 text-[#365e54]">
            {number === "01"
              ? "Learn the letters and sounds of Hungarian."
              : lesson.description}
          </p>
          <div className="mt-5 max-w-xs">
            <LessonProgress />
          </div>
          <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-3 text-sm font-bold">
            <Link
              to={lesson.to}
              className="inline-flex items-center gap-3 rounded-xl bg-[#155745] px-5 py-3 text-white transition-colors hover:bg-[#0f4235]"
            >
              {action}
              <ArrowRight size={17} />
            </Link>
            {last && last !== lesson && (
              <Link to={last.to} className="underline hover:no-underline">
                Revisit {last.title}
              </Link>
            )}
          </div>
        </div>
      </section>
      <section>
        <h2 className={heading}>Quick practice</h2>
        <div className="mt-4 grid gap-4 md:grid-cols-3">
          {practice.map(({ title, subtitle, to, art }) => (
            <Link
              key={to}
              to={to}
              className="group relative flex items-center gap-4 rounded-2xl border bg-card p-5 transition-colors hover:border-primary/60 md:flex-col md:items-start xl:flex-row xl:items-center"
            >
              <img src={"/" + art + ".svg"} width="68" height="68" alt="" />
              <div>
                <h3 className="text-lg font-bold tracking-tight">{title}</h3>
                <p className="mt-1 text-sm text-muted-foreground">{subtitle}</p>
              </div>
              <ArrowUpRight
                size={17}
                className="absolute top-4 right-4 text-muted-foreground group-hover:text-primary"
              />
            </Link>
          ))}
        </div>
      </section>
      <div className="grid gap-7 md:grid-cols-[1.65fr_1fr]">
        <section>
          <div className="mb-4 flex items-center justify-between gap-2">
            <h2 className={heading}>Grammar lessons</h2>
            <Link
              to="/grammar"
              className="flex items-center gap-1 text-sm font-bold text-primary hover:underline"
            >
              View all <ArrowRight size={16} />
            </Link>
          </div>
          <GrammarLessonLinks limit={3} />
        </section>
        <PhraseOfTheDay />
      </div>
    </div>
  );
}
