import { NavLink, Outlet } from "react-router-dom";

const phrases = [
  ["Phrases", "/phrasebook"],
  ["Emotions", "/erzes"],
  ["Add phrase", "/phrasebook/create"],
];
const cards = [
  ["Study", "/flash-cards"],
  ["Create", "/flash-cards/create"],
];

export function StudyTabs({
  section,
}: {
  section: "Phrasebook" | "Flash Cards";
}) {
  const group = section === "Phrasebook" ? phrases : cards;
  return (
    <>
      <nav
        aria-label={section}
        className="flex flex-wrap justify-center rounded-xl border bg-card p-1 text-sm font-semibold"
      >
        {group.map(([title, to]) => (
          <NavLink
            end
            key={to}
            to={to}
            className="rounded-lg px-3 py-2 text-muted-foreground hover:bg-muted aria-[current=page]:bg-primary aria-[current=page]:text-primary-foreground"
          >
            {title}
          </NavLink>
        ))}
      </nav>
      <Outlet />
    </>
  );
}
