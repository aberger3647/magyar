import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  BookOpen,
  House,
  Layers,
  Menu,
  MessagesSquare,
  NotebookText,
  PencilLine,
} from "lucide-react";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/theme-toggle";
import { SearchTrigger } from "@/components/SearchDialog";
import { normalizeGrammarPath } from "./grammar/lessons";

const groups = [
  { label: "", links: [{ title: "Home", to: "/", icon: House }] },
  {
    label: "Learn",
    links: [
      { title: "Grammar", to: "/grammar", icon: BookOpen },
      { title: "Phrasebook", to: "/phrasebook", icon: MessagesSquare },
      { title: "Blog", to: "/blog", icon: NotebookText },
    ],
  },
  {
    label: "Practice",
    links: [
      { title: "Conjugator", to: "/conjugator", icon: PencilLine },
      { title: "Flash Cards", to: "/flash-cards", icon: Layers },
    ],
  },
];

function Brand() {
  return (
    <Link
      to="/"
      className="flex items-center gap-2 font-display text-[1.75rem] font-bold tracking-tight"
    >
      <img src="/tulip.svg" alt="" width="32" height="40" /> Magyar
    </Link>
  );
}

function Navigation({ close }: { close?: () => void }) {
  const { pathname } = useLocation();
  const path = pathname.replace(/\/$/, "") === "/erzes"
    ? "/phrasebook"
    : normalizeGrammarPath(pathname);
  return (
    <nav aria-label="Main" className="space-y-8">
      {groups.map(({ label, links }) => (
        <div key={label} className="space-y-1">
          {label && (
            <h2 className="mb-3 px-4 text-[11px] font-bold tracking-[.15em] text-muted-foreground uppercase">
              {label}
            </h2>
          )}
          {links.map(({ title, to, icon: Icon }) => (
            <Link
              key={to}
              to={to}
              onClick={close}
              aria-current={
                path === to || path.startsWith(to + "/") ? "page" : undefined
              }
              className="flex items-center gap-3.5 rounded-xl px-4 py-3 font-medium text-foreground/80 hover:bg-muted aria-[current=page]:bg-accent aria-[current=page]:font-bold aria-[current=page]:text-primary"
            >
              <Icon size={20} strokeWidth={1.8} />
              {title}
            </Link>
          ))}
        </div>
      ))}
    </nav>
  );
}

export function Nav() {
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  return (
    <>
      <aside className="fixed inset-y-0 left-0 hidden w-60 flex-col overflow-auto border-r bg-card px-5 py-8 lg:flex">
        <div className="mb-11 pl-3">
          <Brand />
        </div>
        <Navigation />
        <div className="mt-auto pt-10">
          <div className="flex items-center gap-3 border-t px-3 pt-5 text-sm font-semibold">
            <span className="h-4 w-6 rounded-xs bg-[linear-gradient(#cc4142_33%,white_33%_66%,#397659_66%)] ring-1 ring-border" />
            Hungarian
            <div className="ml-auto">
              <ThemeToggle />
            </div>
          </div>
        </div>
      </aside>
      <header className="-mx-4 mb-6 flex items-center justify-between border-b bg-card px-4 py-3 sm:-mx-8 lg:hidden">
        <Sheet open={open} onOpenChange={setOpen}>
          <SheetTrigger asChild>
            <Button variant="ghost" size="icon" aria-label="Open Menu">
              <Menu />
            </Button>
          </SheetTrigger>
          <SheetContent side="left" className="w-72 overflow-auto p-5">
            <SheetTitle className="mb-4 font-display text-2xl">
              Magyar
            </SheetTitle>
            <SheetDescription className="sr-only">
              Study navigation
            </SheetDescription>
            <Navigation close={() => setOpen(false)} />
            <ThemeToggle />
          </SheetContent>
        </Sheet>
        <Brand />
        <SearchTrigger />
      </header>
      <div className="mx-auto flex w-full max-w-[1140px] items-center justify-between gap-4 lg:py-8">
        {pathname === "/" && (
          <h1
            lang="hu"
            className="flex items-start max-lg:pb-6 font-display text-4xl font-semibold tracking-tight sm:text-[2.65rem]"
          >
            Szia!
            <svg
              aria-hidden="true"
              width="29"
              height="30"
              viewBox="0 0 29 30"
              fill="none"
              stroke="#e45d40"
              strokeWidth="3.4"
              strokeLinecap="round"
            >
              <path d="M7 11 11 2m2 14 11-7m-8 14 9 1" />
            </svg>
          </h1>
        )}
        <SearchTrigger
          size="hero"
          className="ml-auto hidden h-11 max-w-[365px] border-border bg-card text-sm shadow-none lg:flex"
        />
      </div>
    </>
  );
}
