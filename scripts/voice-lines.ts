/** Every fixed sentence the app can read aloud. Run with `npx tsx scripts/voice-lines.ts`. */
import { ACTIVITIES } from "../src/data/activities";
import { CHILD_ANCHOR } from "../src/data/anchors";
import { BOARD_PRESETS } from "../src/data/clinicalMatrix";
import { MOVEMENT_GAMES } from "../src/data/games";
import { PRACTICES } from "../src/data/paths";
import { spokenText, symbolIdForLabel, SYMBOLS } from "../src/data/symbols";
import { planPractice, WEEK_PLANS } from "../src/data/weekPlans";
import { FEELING_LEVELS } from "../src/data/feelings";

const lines = new Set<string>();
const planned = WEEK_PLANS.flatMap((w) => w.days.map((d) => planPractice(d.practice)));
for (const p of [...Object.values(PRACTICES), ...planned]) {
  for (const step of p.steps) lines.add(p.say ? `${step} You can say: ${p.say}` : step);
}
for (const g of MOVEMENT_GAMES) g.steps.forEach((s) => lines.add(s));
for (const a of ACTIVITIES) {
  a.steps.forEach((s) => lines.add(s));
  lines.add(a.say);
}
for (const s of SYMBOLS) lines.add(s.speechText);
for (const preset of Object.values(BOARD_PRESETS)) {
  for (const { label } of [...preset.tasks, ...preset.rewards, preset.bigReward]) {
    lines.add(spokenText(label, symbolIdForLabel(label)));
  }
}
FEELING_LEVELS.forEach((l) => lines.add(l.speech));
// The shared activity screen: the child’s label, “All done” and the check-in choices.
Object.values(CHILD_ANCHOR).forEach((l) => lines.add(l));
["All done", "Enjoyed it", "It was OK", "It was hard", "It helped", "A little", "Not today"].forEach((l) => lines.add(l));
console.log(JSON.stringify([...lines].filter((l) => l.trim())));
