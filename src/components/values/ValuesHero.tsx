import { heading, panel } from "./theme";

const BEATS = [
  ["Do", "Try the job with your own hands. Help is allowed."],
  ["Pause", "Stop for ten seconds. Notice your body and what you see."],
  ["Think", "Say why it mattered, and who it helped."],
] as const;

export function ValuesHero() {
  return (
    <header className={panel}>
      <h1 className={`text-4xl leading-tight sm:text-5xl ${heading}`}>Nurturing Values</h1>
      <p className="mt-3 max-w-3xl text-lg">
        We want children to know why, not only to obey. A child who understands a reason can use it when no one is
        watching, say thank you and mean it, and grow more independent.
      </p>
      <ol className="mt-4 grid gap-3 sm:grid-cols-3">
        {BEATS.map(([word, text], i) => (
          <li key={word} className="rounded-2xl border-2 border-[#eadfd2] bg-[var(--values-bg,#FAF6F0)] p-4">
            <p className={`font-serif text-2xl ${heading}`}>
              {i + 1}. {word}
            </p>
            <p className="mt-1">{text}</p>
          </li>
        ))}
      </ol>
      <p className="mt-4 text-sm">
        A family values and daily-reflection space. It is not therapy, a medical tool or an assessment.
      </p>
    </header>
  );
}
