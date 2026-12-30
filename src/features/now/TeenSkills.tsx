import { StepPicture } from "@/components/StepPicture";
import { Card } from "@/components/ui";
import { TEEN_SKILLS, type TeenSkill } from "@/data/everydaySkills";

function SkillCard({ skill }: { skill: TeenSkill }) {
  const allPictures = skill.pictures === 3;
  return (
    <Card className="mt-3">
      <details>
        <summary className="min-h-11 cursor-pointer py-2 text-lg font-bold text-ink">{skill.title}</summary>
        <p className="mt-1 text-sm font-semibold text-calm-700">Draft · not yet clinically reviewed</p>
        <p className="mt-2">
          <strong>Helpful to have:</strong> {skill.helpfulToHave}
        </p>
        {allPictures ? null : <StepPicture id={skill.id} step={1} className="mt-3 w-full max-w-sm" />}
        <ol className={`mt-3 grid gap-4 ${allPictures ? "sm:grid-cols-3" : ""}`}>
          {skill.steps.map((step, i) => (
            <li key={step} className="min-w-0">
              {allPictures ? <StepPicture id={skill.id} step={i + 1} className="w-full" /> : null}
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
        {skill.parentNote ? (
          <details className="mt-2">
            <summary className="min-h-11 cursor-pointer py-2 font-semibold text-ink">
              Extra support (for parents)
            </summary>
            <p>{skill.parentNote}</p>
          </details>
        ) : null}
      </details>
    </Card>
  );
}

/** Shown only when the teen age group is chosen; the pictures come from the teen folder. */
export function TeenSkills() {
  return (
    <section className="mt-8" aria-labelledby="teen-skills">
      <h2 id="teen-skills" className="text-2xl font-bold">
        Everyday skills
      </h2>
      {TEEN_SKILLS.filter((s) => !s.optional).map((skill) => (
        <SkillCard key={skill.id} skill={skill} />
      ))}
      <details className="mt-4">
        <summary className="min-h-11 cursor-pointer py-2 text-lg font-bold text-ink">More skills, if useful</summary>
        {TEEN_SKILLS.filter((s) => s.optional).map((skill) => (
          <SkillCard key={skill.id} skill={skill} />
        ))}
      </details>
    </section>
  );
}
