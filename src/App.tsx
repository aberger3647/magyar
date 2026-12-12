import { useEffect, useRef } from "react";
import {
  BrowserRouter as Router,
  Route,
  Routes,
  Outlet,
  useLocation,
} from "react-router-dom";
import { Nav, Home, Conjugator } from "./components";
import { QuizPrefsForm } from "./components/QuizPrefsForm";
import { Blog } from "./components/Blog";
import { BlogPost } from "./components/BlogPost";
import { FlashCard } from "./components/FlashCard";
import { Grammar } from "./components/Grammar";
import { LessonProgressProvider } from "./components/grammar/LessonProgress";
import { grammarLessons, normalizeGrammarPath } from "./components/grammar/lessons";
import { Phrasebook, CreatePhrase } from "./components/Phrasebook";
import { Erzes } from "./components/Erzes";
import { CreateFlashCard } from "./components/CreateFlashCard";
import { NotFound } from "./components/NotFound";
import { SearchPage } from "./components/SearchPage";
import { SearchProvider } from "./components/SearchDialog";
import { StudyTabs } from "./components/StudyTabs";
import { isDemoMode } from "./lib/demo";

const SITE_NAME = "Learn Magyar Language";
const SITE_ORIGIN = "https://magyar.alexberger.dev";

const ROUTE_TITLES: Record<string, string> = {
  "/": SITE_NAME,
  "/search": `Search · ${SITE_NAME}`,
  "/conjugator": `Conjugator Quiz · ${SITE_NAME}`,
  "/flash-cards": `Flash Cards · ${SITE_NAME}`,
  "/flash-cards/create": `Create Flash Cards · ${SITE_NAME}`,
  "/grammar": `Grammar · ${SITE_NAME}`,
  ...Object.fromEntries(
    grammarLessons.map(({ to, title }) => [to, `${title} · ${SITE_NAME}`]),
  ),
  "/grammar/alphabet": `Alphabet and Pronunciation · ${SITE_NAME}`,
  "/phrasebook": `Phrasebook · ${SITE_NAME}`,
  "/phrasebook/create": `Add phrase · ${SITE_NAME}`,
  "/erzes": `Érzem… · ${SITE_NAME}`,
  "/blog": `Blog · ${SITE_NAME}`,
};

function getRouteTitle(pathname: string): string {
  const normalized = pathname.length > 1 ? pathname.replace(/\/+$/, "") : "/";
  if (ROUTE_TITLES[normalized]) return ROUTE_TITLES[normalized];
  if (normalized.startsWith("/conjugator/"))
    return `Conjugator Quiz · ${SITE_NAME}`;
  if (normalized.startsWith("/blog/")) return `Blog · ${SITE_NAME}`;
  return `Page not found · ${SITE_NAME}`;
}

function Layout() {
  const { pathname } = useLocation();
  const mainRef = useRef<HTMLElement>(null);
  const isFirstRender = useRef(true);

  useEffect(() => {
    const path = normalizeGrammarPath(pathname);
    document.title = getRouteTitle(path);
    const canonical = document.querySelector<HTMLLinkElement>(
      'link[rel="canonical"]',
    );
    if (canonical) {
      canonical.href = `${SITE_ORIGIN}${path}`;
    }
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    window.scrollTo(0, 0);
    mainRef.current?.focus({ preventScroll: true });
  }, [pathname]);

  return (
    <SearchProvider>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-md focus:bg-primary focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-primary-foreground focus:ring-2 focus:ring-ring focus:ring-offset-2 focus:outline-none"
      >
        Skip to main content
      </a>
      <div className="px-4 pb-12 sm:px-8 lg:ml-60 lg:px-12 xl:px-16">
        <Nav />
        {isDemoMode && (
          <p className="border-b border-border bg-muted/40 px-4 py-2 text-center text-sm text-muted-foreground">
            Offline demo · Built-in lessons, quizzes, phrases, and a sample blog
            post. Flash cards and shared phrase editing are unavailable.
          </p>
        )}
        <main
          id="main-content"
          ref={mainRef}
          tabIndex={-1}
          className="flex flex-col items-center mx-auto max-w-[1140px] gap-5 outline-none"
        >
          <LessonProgressProvider>
            <Outlet />
          </LessonProgressProvider>
        </main>
      </div>
    </SearchProvider>
  );
}

function App() {
  return (
    <>
      <Router>
        <Routes>
          <Route path="/" element={<Layout />}>
            <Route index element={<Home />} />
            <Route path="/search" element={<SearchPage />} />
            <Route path="/conjugator/:tense/:voice/" element={<Conjugator />} />
            <Route path="/conjugator" element={<QuizPrefsForm />} />
            <Route element={<StudyTabs section="Flash Cards" />}>
              <Route path="/flash-cards" element={<FlashCard />} />
              <Route path="/flash-cards/create" element={<CreateFlashCard />} />
            </Route>
            <Route path="/grammar/*" element={<Grammar />} />
            <Route element={<StudyTabs section="Phrasebook" />}>
              <Route path="/phrasebook" element={<Phrasebook />} />
              <Route path="/phrasebook/create" element={<CreatePhrase />} />
              <Route path="/erzes" element={<Erzes />} />
            </Route>
            <Route path="/blog" element={<Blog />} />
            <Route path="/blog/:slug" element={<BlogPost />} />
            <Route path="*" element={<NotFound />} />
          </Route>
        </Routes>
      </Router>
    </>
  );
}

export default App;
