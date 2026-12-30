import { StepPicture } from "@/components/StepPicture";
import { Card } from "@/components/ui";
import { TEEN_SKILLS } from "@/data/everydaySkills";

/** Shown only when the teen age group is chosen; the pictures come from the teen folder. */
export function TeenSkills() {
  return (
    <section className="mt-8" aria-labelledby="teen-skills">
      <h2 id="teen-skills" className="text-2xl font-bold">
        Everyday skills
      </h2>
      {TEEN_SKILLS.map((skill) => (
        <Card key={skill.id} className="mt-3">
          <details>
            <summary className="min-h-11 cursor-pointer py-2 text-lg font-bold text-ink">{skill.title}</summary>
            <p className="mt-1 text-sm font-semibold text-calm-700">Draft · not yet clinically reviewed</p>
            <p className="mt-2">
              <strong>Helpful to have:</strong> {skill.helpfulToHave}
            </p>
            <ol className="mt-3 grid gap-4 sm:grid-cols-3">
              {skill.steps.map((step, i) => (
                <li key={step} className="min-w-0">
                  <StepPicture id={skill.id} step={i + 1} className="w-full" />
                  <p className="mt-2">
                    <span className="block text-sm font-semibold text-calm-700">Step {i + 1}</span>
                    {step}
                  </p>
                </li>
              ))}
            </ol>
            <p className="mt-3">
              <strong>Success today:</strong> {skill.successToday}
            </p>
            <p className="mt-2">
              <strong>Stop if:</strong> {skill.stopIf}
            </p>
          </details>
        </Card>
      ))}
    </section>
  );
}
