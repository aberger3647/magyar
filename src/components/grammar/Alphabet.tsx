import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import AlphabetTable from "../AlphabetTable";
import { LessonReader } from "./LessonReader";

const BilingualCardHeader = ({ english, hungarian }: { english: string; hungarian: string }) => {
  return (
    <CardTitle className="grid grid-cols-2 gap-4 text-xl sm:text-2xl">
      <span>{english}</span>
      <span className="text-right">{hungarian}</span>
    </CardTitle>
  );
};

const Alphabet = () => {
  return (
    <LessonReader>
      <div className="min-w-0 space-y-8 sm:space-y-12">
        <div className="space-y-2">
          <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">Alphabet and Pronunciation</h1>
        </div>

        <Card>
          <CardHeader>
            <BilingualCardHeader english="The Hungarian Alphabet" hungarian="A magyar ábécé" />
          </CardHeader>
          <CardContent className="min-w-0">
            <div className="w-full overflow-x-auto">
              <div className="min-w-[640px]">
                <AlphabetTable />
              </div>
            </div>
            <div className="mt-6 rounded-md bg-muted p-4 text-sm italic wrap-break-word">
              Note: The * letters (Q, W, X, Y) generally only occur in foreign words or traditional family names.
            </div>
          </CardContent>
        </Card>
      </div>
    </LessonReader>
  );
};

export default Alphabet;
