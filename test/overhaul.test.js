import assert from "node:assert/strict";
import test from "node:test";
import { suggestedProgramme, programmePhase, programmeAlreadyApplied, DECEMBER_DAYS, JANUARY_DAYS, DUMBBELL_CAP_LB } from "../src/programme.js";
import { suggestNutrition, latestBodySnapshot } from "../src/nutritionPlan.js";
import { recentLoggedFoods, cloneFoodsForDay, quickAddFood, missedLogDates } from "../src/quickLog.js";
import { goalCards, loggingStreak } from "../src/goalProgress.js";
import { recordCounts, restoreKeepingHistory, countsMatchOrGrow, historyRows } from "../src/historyArchive.js";
import { buildBackupPayload } from "../src/backup.js";
import { mergeDocuments } from "../src/syncMerge.js";

function sampleBackup() {
  const history = [];
  const days = [];
  for (let i = 0; i < 40; i++) {
    const dateObj = new Date(2026, 7, 1 + i);
    const date = `${dateObj.getFullYear()}-${String(dateObj.getMonth() + 1).padStart(2, "0")}-${String(dateObj.getDate()).padStart(2, "0")}`;
    history.push({
      date,
      calories: 1800 + i,
      protein: 140,
      carbs: 160,
      fat: 60,
      fiber: 25,
      weight: 200 - i * 0.5,
      water: 2000,
      steps: 7000 + i,
      workoutDone: i % 3 === 0,
    });
    days.push({
      date,
      day: {
        foods: [{ id: `food-${i}`, name: "Example meal", calories: 1800 + i, protein: 140, carbs: 160, fat: 60, fiber: 25 }],
        weight: 200 - i * 0.5,
        water: 2000,
        steps: 7000 + i,
        workout: i % 3 === 0 ? { done: true, type: "Strength", duration: 30 } : null,
        locked: false,
      },
    });
  }
  return {
    targets: { calories: 2100, protein: 150, carbs: 200, fat: 70, fiber: 30, water: 2500, steps: 8000 },
    meta: { streak: 4, lastLoggedDate: "2026-09-12" },
    history,
    days,
    recipes: [{ id: "recipe-1", name: "Example shake", calories: 180, protein: 30, carbs: 8, fat: 3, fiber: 1 }],
    bodyComp: [
      { date: "2026-08-01", weight: 200, bodyFatPct: 28, muscleMass: 130 },
      { date: "2026-09-12", weight: 180, bodyFatPct: 24, muscleMass: 129 },
    ],
    measurements: [
      { date: "2026-08-01", waist: 92, arm: 34 },
      { date: "2026-09-12", waist: 84, arm: 35 },
    ],
    milestones: [{ weight: 180, bodyFat: 22, waist: 82 }],
    mealTypes: ["Breakfast", "Lunch", "Dinner"],
    supplementGroups: [{ key: "morning", title: "Morning", note: "", items: [{ id: "s1", name: "Example vitamin", dose: "1", detail: "", reminder: false, asNeeded: false }] }],
    supplementRules: ["With food."],
    workoutDays: [{ key: "oldA", label: "Old", sub: "Full body", mode: "circuit", exercises: [{ icon: "squat", name: "Squat", cue: "", sets: "3×8-12", tag: "Legs", startWeight: "16", rest: 60 }] }],
    weeklyWorkoutTarget: 3,
    workoutPlanBackups: [],
    exerciseWeightLog: [
      { id: "set-1", date: "2026-08-04", exercise: "Squat", weight: 16, reps: 10, setNumber: 1 },
      { id: "set-2", date: "2026-09-10", exercise: "Curl", weight: 16, reps: 12, setNumber: 1 },
    ],
    photoIndex: [{ id: "photo-1", date: "2026-08-01", angle: "Front" }],
    photos: { "photo-1": "data:image/jpeg;base64,abc" },
  };
}

test("December restart runs until the January plan week", () => {
  assert.equal(programmePhase("2026-12-20"), "before");
  assert.equal(programmePhase("2026-12-21"), "december");
  assert.equal(programmePhase("2027-01-03"), "december");
  assert.equal(programmePhase("2027-01-04"), "january");
  assert.equal(suggestedProgramme("2026-12-22").workoutDays, DECEMBER_DAYS);
  assert.equal(suggestedProgramme("2027-01-04").workoutDays, JANUARY_DAYS);
  assert.equal(programmeAlreadyApplied(DECEMBER_DAYS, "2026-12-22"), true);
  assert.equal(programmeAlreadyApplied(DECEMBER_DAYS, "2027-01-04"), false);
});

test("suggested sessions stay at or under the dumbbell cap and skip loaded hinging", () => {
  for (const day of [...DECEMBER_DAYS, ...JANUARY_DAYS]) {
    for (const exercise of day.exercises) {
      if (exercise.startWeight !== "bodyweight") {
        assert.ok(Number(exercise.startWeight) <= DUMBBELL_CAP_LB, exercise.name);
      }
      assert.equal(/deadlift|good morning|sit-up/i.test(exercise.name), false, exercise.name);
    }
  }
});

test("nutrition suggestion does not mutate saved targets", () => {
  const current = { calories: 2100, protein: 150, carbs: 200, fat: 70, fiber: 30, water: 2500, steps: 8000 };
  const snapshot = latestBodySnapshot(
    [{ date: "2026-09-12", weight: 180, bodyFatPct: 24 }],
    [{ date: "2026-09-12", weight: 180 }],
  );
  const suggestion = suggestNutrition(snapshot, current);
  assert.equal(suggestion.ready, true);
  assert.equal(suggestion.suggestion, true);
  assert.equal(current.calories, 2100);
  assert.equal(current.protein, 150);
  assert.ok(suggestion.protein >= 140);
});

test("quick log helpers copy foods and find blank days", () => {
  const recents = recentLoggedFoods([
    { date: "2026-09-11", day: { foods: [{ name: "Shake", calories: 180, protein: 30 }] } },
  ], []);
  assert.equal(recents[0].name, "Shake");
  const copied = cloneFoodsForDay(recents, () => "new-id");
  assert.equal(copied[0].id, "new-id");
  assert.equal(quickAddFood({ calories: 250, protein: 20 }, () => "q1").calories, 250);
  assert.deepEqual(missedLogDates([{ date: "2026-09-12", calories: 1800 }], "2026-09-13", 2), ["2026-09-11"]);
});

test("goal cards read streaks and measurement change", () => {
  const cards = goalCards({
    history: [
      { date: "2026-09-11", calories: 1800, weight: 181 },
      { date: "2026-09-12", calories: 1900, weight: 180 },
    ],
    bodyComp: [{ date: "2026-09-12", muscleMass: 129 }],
    measurements: [
      { date: "2026-08-01", arm: 34, waist: 90 },
      { date: "2026-09-12", arm: 35.5, waist: 84 },
    ],
    exerciseLog: [{ date: "2026-09-12", exercise: "Curl" }],
    workoutDays: [{ exercises: [{ name: "Curl", tag: "Arms" }] }],
    today: "2026-09-12",
  });
  assert.equal(loggingStreak([{ date: "2026-09-12", calories: 1900 }], "2026-09-12"), 1);
  assert.equal(cards.arm.delta, 1.5);
  assert.equal(cards.armSets, 1);
});

test("a realistic backup keeps every record count after restore", () => {
  const backup = sampleBackup();
  const before = recordCounts(backup);
  const restored = restoreKeepingHistory({ history: [], days: [], recipes: [], bodyComp: [], measurements: [], exerciseWeightLog: [], photoIndex: [], photos: {} }, backup);
  const after = recordCounts(restored);
  assert.equal(countsMatchOrGrow(before, after), true);
  assert.equal(after.history, 40);
  assert.equal(after.days, 40);
  assert.equal(after.foods, 40);
  assert.equal(after.bodyComp, 2);
  assert.equal(after.measurements, 2);
  assert.equal(after.exerciseWeightLog, 2);
  assert.equal(after.photoIndex, 1);
  assert.equal(after.photos, 1);
  assert.equal(after.supplementGroups, 1);
  assert.equal(after.milestones, 1);
  assert.equal(historyRows(restored.history).length, 40);
  const again = restoreKeepingHistory(restored, backup);
  assert.deepEqual(recordCounts(again), after);
});

test("restore does not drop a day that exists only on the phone", () => {
  const backup = sampleBackup();
  const current = {
    history: [{ date: "2026-10-01", calories: 1700, protein: 140 }],
    days: [{ date: "2026-10-01", day: { foods: [{ id: "keep", name: "Kept meal", calories: 1700 }], water: 500, steps: 1000 } }],
    recipes: [],
    bodyComp: [],
    measurements: [],
    exerciseWeightLog: [{ id: "local-set", date: "2026-10-01", exercise: "Curl", weight: 16 }],
    photoIndex: [],
    photos: {},
  };
  const restored = restoreKeepingHistory(current, backup);
  assert.equal(restored.history.some((row) => row.date === "2026-10-01"), true);
  assert.equal(restored.days.some((rec) => rec.date === "2026-10-01"), true);
  assert.equal(restored.exerciseWeightLog.some((row) => row.id === "local-set"), true);
  assert.equal(restored.history.length, 41);
});

test("full backup payload includes history, workouts, photos, and settings", () => {
  const backup = sampleBackup();
  const payload = buildBackupPayload({ ...backup, today: { date: "2026-09-12", day: backup.days[0].day } });
  assert.equal(payload.history.length, 40);
  assert.equal(payload.exerciseWeightLog.length, 2);
  assert.equal(payload.photoIndex.length, 1);
  assert.equal(payload.photos["photo-1"].startsWith("data:image"), true);
  assert.equal(payload.supplementGroups.length, 1);
  assert.equal(payload.targets.calories, 2100);
});

test("sync merge keeps older history, workouts, and photos from both sides", () => {
  const local = {
    history: [{ date: "2026-08-01", calories: 1800, weight: 200, water: 1000, steps: 5000, workoutDone: true }],
    days: [{ date: "2026-08-01", day: { foods: [{ id: "a", name: "Old meal", calories: 1800 }], water: 1000, steps: 5000, workout: { done: true }, locked: false } }],
    exerciseWeightLog: [{ id: "set-old", date: "2026-08-01", exercise: "Curl", weight: 16, reps: 10 }],
    photoIndex: [{ id: "photo-old", date: "2026-08-01", angle: "Front" }],
    bodyComp: [{ date: "2026-08-01", weight: 200, bodyFatPct: 28 }],
    measurements: [{ date: "2026-08-01", waist: 92 }],
  };
  const remote = {
    history: [{ date: "2026-09-12", calories: 1900, weight: 180, water: 2000, steps: 8000, workoutDone: false }],
    days: [{ date: "2026-09-12", day: { foods: [{ id: "b", name: "New meal", calories: 1900 }], water: 2000, steps: 8000, workout: null, locked: false } }],
    exerciseWeightLog: [{ id: "set-new", date: "2026-09-12", exercise: "Press", weight: 16, reps: 8 }],
    photoIndex: [{ id: "photo-new", date: "2026-09-12", angle: "Side" }],
    bodyComp: [{ date: "2026-09-12", weight: 180, bodyFatPct: 24 }],
    measurements: [{ date: "2026-09-12", waist: 84 }],
  };
  const merged = mergeDocuments(local, remote, { now: "2026-09-13T12:00:00.000Z" }).document;
  assert.equal(merged.history.length, 2);
  assert.equal(merged.days.length, 2);
  assert.equal(merged.bodyComp.length, 2);
  assert.equal(merged.measurements.length, 2);
  assert.equal(merged.exerciseWeightLog.length, 2);
  assert.equal(merged.photoIndex.length, 2);
  assert.equal(merged.history.some((row) => row.date === "2026-08-01" && row.weight === 200), true);
});
