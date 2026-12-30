import assert from "node:assert/strict";
import { test } from "node:test";
import { resolveActivityForProfile as resolve, struggledLately } from "../src/lib/adapt.ts";

const activity = { steps: ["a", "b", "c", "d", "e"], minutes: 5, shortSteps: [0, 1, 3] };
const ALL = [0, 1, 2, 3, 4];
const CORE = [0, 1, 3];
// [age, level, steps, seconds]
const TABLE = [
  ["early", "level1", ALL, 300],
  ["early", "level2", CORE, 180],
  ["early", "level3", CORE, 60],
  ["school", "level1", ALL, 300],
  ["school", "level2", ALL, 300],
  ["school", "level3", CORE, 60],
  ["teen", "level1", ALL, 300],
  ["teen", "level2", ALL, 300],
  ["teen", "level3", CORE, 60],
];

for (const [age, level, steps, timerSeconds] of TABLE) {
  test(`${age} ${level}`, () => {
    const cueDensity = level === "level3" ? "child-anchor-only" : "balanced";
    assert.deepEqual(resolve(activity, { age, level }), { steps, timerSeconds, cueDensity });
  });
  test(`${age} ${level}, Hard-Day`, () => {
    assert.deepEqual(resolve(activity, { age, level, hardDay: true }), {
      steps: CORE,
      timerSeconds: 60,
      cueDensity: "child-anchor-only",
    });
  });
}

test("parent’s choice wins", () => {
  assert.deepEqual(resolve(activity, { age: "early", level: "level3", hardDay: true }, "full").steps, ALL);
  assert.deepEqual(resolve(activity, { age: "teen", level: "level1" }, "short").steps, CORE);
});

test("without named core steps, every step is kept", () => {
  const plain = { steps: ["a", "b", "c"], minutes: 0.5 };
  const shape = resolve(plain, { age: "early", level: "level3", hardDay: true });
  assert.deepEqual(shape.steps, [0, 1, 2]);
  assert.equal(shape.timerSeconds, 30);
});

test("unknown profile values fall back to the full activity", () => {
  assert.deepEqual(resolve(activity, { age: "toddler", level: "level1" }).steps, ALL);
});

const visit = (day, over) => ({ activityId: "x", at: `2026-12-${day}`, completed: true, ...over });

test("two hard or early-stopped visits in a row suggest the short version", () => {
  assert.equal(struggledLately([visit("01", { rating: "hard" }), visit("02", { completed: false })], "x"), true);
  assert.equal(struggledLately([visit("01", { rating: "hard" })], "x"), false);
  assert.equal(struggledLately([visit("02", { rating: "good" }), visit("01", { rating: "hard" }), visit("03", { rating: "hard" })], "x"), false);
  assert.equal(struggledLately([visit("01", { rating: "hard" }), visit("02", { rating: "hard" })], "y"), false);
});
