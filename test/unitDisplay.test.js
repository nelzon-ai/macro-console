import assert from "node:assert/strict";
import test from "node:test";
import {
  bodyWeightDisplay,
  bodyWeightSource,
  circumferenceDisplay,
  formatBodyWeight,
  formatCircumference,
  formatInches,
  toPounds,
  toRoundedPounds,
  weightUnitOf,
} from "../src/unitDisplay.js";

test("body weight in pounds also shows stone and remainder pounds", () => {
  assert.equal(formatBodyWeight(183.8), "183.8 lb (13 st 1.8 lb)");
  assert.equal(formatBodyWeight(184), "184 lb (13 st 2.0 lb)");
  assert.equal(formatBodyWeight(14), "14 lb (1 st 0.0 lb)");
  assert.equal(formatBodyWeight(0), "0 lb (0 st 0.0 lb)");
  assert.equal(formatBodyWeight("183.8"), "183.8 lb (13 st 1.8 lb)");
});

test("a remainder that rounds to 14 stone rolls into the next stone", () => {
  assert.equal(formatBodyWeight(13.97), "14 lb (1 st 0.0 lb)");
  assert.equal(formatBodyWeight(181.97), "182 lb (13 st 0.0 lb)");
  assert.equal(formatBodyWeight(13.94), "13.9 lb (0 st 13.9 lb)");
});

test("kilograms and stone convert to the pound display", () => {
  assert.equal(toRoundedPounds(80, "kg"), 176.4);
  assert.equal(formatBodyWeight(80, "kg"), "176.4 lb (12 st 8.4 lb)");
  assert.equal(formatBodyWeight(80, "kilograms"), "176.4 lb (12 st 8.4 lb)");
  assert.equal(toPounds(2, "st"), 28);
  assert.equal(formatBodyWeight(2, "stone"), "28 lb (2 st 0.0 lb)");
  assert.equal(formatBodyWeight(183.8, "lbs"), "183.8 lb (13 st 1.8 lb)");
});

test("signed deltas keep the sign on the pound side", () => {
  assert.equal(formatBodyWeight(1.24, "lb", { signed: true }), "+1.2 lb (0 st 1.2 lb)");
  assert.equal(formatBodyWeight(-2.26, "lb", { signed: true }), "-2.3 lb (0 st 2.3 lb)");
  assert.equal(formatBodyWeight(0, "lb", { signed: true }), "0 lb (0 st 0.0 lb)");
  assert.equal(formatBodyWeight(0.34, "lb", { signed: true, suffix: "/wk" }), "+0.3 lb/wk (0 st 0.3 lb)");
});

test("blank and non-numeric weights stay blank", () => {
  assert.equal(formatBodyWeight(""), "");
  assert.equal(formatBodyWeight(null), "");
  assert.equal(formatBodyWeight("nope"), "");
  assert.equal(bodyWeightDisplay(null), null);
});

test("a stored entry is read, not rewritten", () => {
  const pounds = { date: "2026-01-15", weight: 183.8 };
  const tagged = { date: "2026-01-15", weight: 80, weightUnit: "kg" };
  const kilograms = { date: "2026-01-15", weightKg: 80 };
  assert.equal(weightUnitOf(pounds), "lb");
  assert.equal(weightUnitOf(tagged), "kg");
  assert.equal(weightUnitOf(kilograms), "kg");
  assert.deepEqual(bodyWeightSource(pounds), { value: 183.8, unit: "lb" });
  assert.deepEqual(bodyWeightSource(tagged), { value: 80, unit: "kg" });
  assert.deepEqual(bodyWeightSource(kilograms), { value: 80, unit: "kg" });
  assert.equal(formatBodyWeight(bodyWeightSource(tagged).value, bodyWeightSource(tagged).unit), "176.4 lb (12 st 8.4 lb)");
  assert.deepEqual(tagged, { date: "2026-01-15", weight: 80, weightUnit: "kg" });
  assert.deepEqual(kilograms, { date: "2026-01-15", weightKg: 80 });
  assert.deepEqual(pounds, { date: "2026-01-15", weight: 183.8 });
});

test("circumference in centimetres also shows inches to 1 decimal", () => {
  assert.equal(formatInches(2.54), "1.0");
  assert.equal(formatCircumference(2.54), "2.5 cm (1.0 in)");
  assert.equal(formatCircumference(100), "100 cm (39.4 in)");
  assert.equal(formatCircumference(80), "80 cm (31.5 in)");
  assert.equal(formatCircumference("80.2"), "80.2 cm (31.6 in)");
  const display = circumferenceDisplay(50);
  assert.equal(display.text, "50 cm (19.7 in)");
  assert.equal(display.cm, "50 cm");
  assert.equal(display.inches, "(19.7 in)");
});

test("blank circumferences stay blank", () => {
  assert.equal(formatCircumference(""), "");
  assert.equal(formatCircumference(null), "");
  assert.equal(circumferenceDisplay("tape"), null);
});
