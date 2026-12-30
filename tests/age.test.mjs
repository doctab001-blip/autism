import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { cardFor, fitsAge, showsVideo } from "../src/data/ageFit.ts";
import { BOARD_LEARNING, LEARNING, similarTo } from "../src/data/learning.ts";
import { resolveActivityForProfile } from "../src/lib/adapt.ts";

const read = (f) => readFileSync(new URL(`../src/data/${f}`, import.meta.url), "utf8");
const ids = [
  ...[...read("paths.ts").matchAll(/^    id: "(\w+)",$/gm)].map((m) => m[1]).filter((id) => id !== "feel"),
  ...[...read("games.ts").matchAll(/^    id: "(\w+)",$/gm)].map((m) => m[1]),
  ...[...read("activities.ts").matchAll(/\{"id": "([\w-]+)"/g)].map((m) => m[1]),
];

test("all 47 activities have all three learning fields", () => {
  assert.equal(new Set(ids).size, 47);
  for (const id of ids) {
    assert.ok(LEARNING[id]?.gain && LEARNING[id]?.why, id);
    for (const age of ["early", "school", "teen"]) assert.ok(similarTo(id, age, fitsAge).length, `${id} ${age}`);
  }
});

test("every starting board task has its two lines", () => {
  const block = read("clinicalMatrix.ts").split("BOARD_PRESETS")[1];
  for (const [, list] of block.matchAll(/tasks: \[([\s\S]*?)\]/g)) {
    for (const [, label] of list.matchAll(/label: "([^"]+)"/g)) assert.ok(BOARD_LEARNING[label], label);
  }
});

for (const level of ["level1", "level2", "level3"]) {
  test(`teen ${level}: no young-child activities, cards or videos`, () => {
    const young = ["stopGo", "tummy-teddy", "finger-people", "animal-walks", "shelter", "starfish", "goodnight-round"];
    for (const id of ids) {
      for (const other of similarTo(id, "teen", fitsAge)) assert.ok(!young.includes(other), `${id} → ${other}`);
    }
    for (const card of ["bath-shower", "brush-teeth", "put-on-shoes", "play-toys", "bubbles", "quiet-break"]) {
      assert.equal(cardFor(card, "teen"), undefined);
      assert.equal(cardFor(card, "early"), card);
    }
    assert.equal(showsVideo("teen"), false);
    const shape = resolveActivityForProfile({ steps: ["a", "b", "c", "d", "e"], minutes: 5, shortSteps: [0, 1, 3] }, { age: "teen", level });
    assert.equal(shape.steps.length, level === "level3" ? 3 : 5);
  });
}
