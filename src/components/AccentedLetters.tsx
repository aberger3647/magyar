import { Button } from "@/components/ui/button";

const chars = ["á", "é", "í", "ó", "ö", "ő", "ú", "ü", "ű"];

export const AccentedLetters = ({
  handleCharInsert,
}: {
  handleCharInsert: (char: string) => void;
}) => {
  return (
    <div
      role="group"
      aria-label="Insert accented letters"
      className="mb-4 grid grid-cols-9 gap-0.5 sm:gap-1.5"
    >
      {chars.map((char) => (
        <Button
          type="button"
          variant="outline"
          size="sm"
          key={char}
          lang="hu"
          className="h-9 min-w-0 px-0"
          onClick={() => handleCharInsert(char)}
        >
          {char}
        </Button>
      ))}
    </div>
  );
};
