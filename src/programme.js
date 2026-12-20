// Suggested home-dumbbell programmes. These are templates, not a person's log.
// Applying one is always an explicit choice. The previous plan is kept.

export const PROGRAMME_VERSION = "arms-core-2026-12";
export const DECEMBER_START = "2026-12-21";
export const JANUARY_START = "2027-01-04";
export const DUMBBELL_CAP_LB = 24;

export const PROGRESSION_RULES = [
  "Stay at or under 24 lb per dumbbell.",
  "When every set hits the top of the rep range with clean form, first add 1–2 reps.",
  "Then slow the lowering to about 3 seconds, and add a 1-second pause at the hardest point.",
  "Then switch to the one-arm or one-leg version of the same move.",
  "Then add a set, or shorten rest by 15 seconds. Do not chase heavier dumbbells past 24 lb.",
  "If the lower back complains, drop the load, keep the torso braced, and skip any move that hinges under fatigue.",
];

function ex(icon, name, cue, sets, tag, startWeight, rest, extra = {}) {
  return { icon, name, cue, sets, tag, startWeight, rest, per: extra.per || "", notes: extra.notes || "" };
}

export const DECEMBER_DAYS = [
  {
    key: "decA",
    label: "Mon",
    sub: "Easy arms",
    mode: "straight",
    notes: "December restart. Stop with 2 reps in the tank. Seated pressing keeps the lower back quiet.",
    exercises: [
      ex("overheadpress", "Seated Shoulder Press", "Sit tall, press up without leaning back.", "2×8-10", "Shoulders", "12", 75),
      ex("lateralraise", "Side Raise", "Lead with the elbows, stop at shoulder height.", "2×12-15", "Shoulders", "8", 60),
      ex("curl", "Hammer Curl", "Palms face in, elbows stay by your sides.", "2×10-12", "Arms", "12", 60),
      ex("floorpress", "Close-Grip Floor Press", "Elbows tucked, press up from the floor.", "2×8-10", "Arms", "16", 75),
      ex("plank", "Dead Bug", "Low back stays heavy on the floor.", "2×8", "Core", "bodyweight", 45, { per: "each side" }),
    ],
  },
  {
    key: "decB",
    label: "Tue",
    sub: "Easy core",
    mode: "straight",
    notes: "December restart. No loaded hinging. Brace before every squat or lunge.",
    exercises: [
      ex("squat", "Goblet Squat", "Hold one dumbbell at the chest, sit down between the heels.", "2×8-10", "Legs", "16", 75),
      ex("bridge", "Glute Bridge", "Squeeze the glutes, do not arch the lower back.", "2×10-12", "Glutes", "bodyweight", 60),
      ex("splitsquat", "Split Squat", "Torso upright, front heel stays down.", "2×8", "Legs", "bodyweight", 60, { per: "each leg" }),
      ex("plank", "Bird Dog", "Reach long, keep the hips square.", "2×8", "Core", "bodyweight", 45, { per: "each side" }),
      ex("plank", "Side Plank", "Hips high, body in one line.", "2×20s", "Core", "bodyweight", 45, { per: "each side" }),
    ],
  },
  {
    key: "decC",
    label: "Thu",
    sub: "Arms + core",
    mode: "straight",
    notes: "December restart. Support the free hand on a bench for rows.",
    exercises: [
      ex("curl", "Curl", "No swinging. Lower all the way.", "2×10-12", "Arms", "12", 60),
      ex("tricepext", "Overhead Triceps Extension", "Upper arms stay still, elbows point forward.", "2×10-12", "Arms", "12", 60),
      ex("row1arm", "Supported One-Arm Row", "Knee and hand on a bench, back flat.", "2×10-12", "Back", "16", 60, { per: "each arm" }),
      ex("legraise", "Reverse Crunch", "Curl the hips up, do not swing the legs.", "2×10-12", "Core", "bodyweight", 45),
      ex("plank", "Plank", "Ribs down, glutes squeezed.", "2×20-30s", "Core", "bodyweight", 45),
    ],
  },
];

export const JANUARY_DAYS = [
  {
    key: "janA",
    label: "Mon",
    sub: "Arms + shoulders",
    mode: "straight",
    notes: "Full programme. Bigger arms and shoulders. Seated press if standing bothers the back.",
    exercises: [
      ex("overheadpress", "Seated Shoulder Press", "Brace, press overhead, lower to shoulder height.", "4×8-12", "Shoulders", "16", 90),
      ex("lateralraise", "Side Raise", "Light and strict. No shrug.", "3×12-15", "Shoulders", "10", 60),
      ex("reardeltfly", "Chest-Supported Rear Raise", "Chest on an incline or bench, raise out to the sides.", "3×12-15", "Shoulders", "8", 60),
      ex("curl", "Curl", "Elbows pinned, full stretch at the bottom.", "3×8-12", "Arms", "16", 75),
      ex("curl", "Hammer Curl", "Neutral grip, no swing.", "3×10-12", "Arms", "16", 60),
      ex("tricepext", "Overhead Triceps Extension", "Elbows in, full lockout.", "3×10-12", "Arms", "16", 75),
      ex("floorpress", "Close-Grip Floor Press", "Elbows tucked, triceps finish the press.", "3×8-12", "Arms", "20", 90),
    ],
  },
  {
    key: "janB",
    label: "Tue",
    sub: "Core + legs",
    mode: "straight",
    notes: "Visible abs come from the waist staying down and the core getting stronger. No heavy hinge.",
    exercises: [
      ex("squat", "Goblet Squat", "Chest tall, knees track over the toes.", "3×8-12", "Legs", "24", 90),
      ex("lunge", "Reverse Lunge", "Step back, torso upright.", "3×8", "Legs", "16", 75, { per: "each leg" }),
      ex("bridge", "Glute Bridge", "Pause at the top, ribs down.", "3×10-12", "Glutes", "20", 60),
      ex("legraise", "Reverse Crunch", "Slow lower, low back stays down.", "3×10-15", "Core", "bodyweight", 45),
      ex("plank", "Dead Bug", "Exhale as the opposite arm and leg reach.", "3×8", "Core", "bodyweight", 45, { per: "each side" }),
      ex("plank", "Hollow Hold", "Low back pressed down, shoulders off the floor.", "3×20-30s", "Core", "bodyweight", 45),
      ex("plank", "Side Plank", "Straight line from head to feet.", "3×20-30s", "Core", "bodyweight", 45, { per: "each side" }),
      ex("calf2leg", "Suitcase Carry", "One dumbbell, walk tall, do not lean.", "3×20", "Core", "24", 60, { per: "steps each side", notes: "Stand tall. Switch hands each set." }),
    ],
  },
  {
    key: "janC",
    label: "Thu",
    sub: "Arms + core",
    mode: "straight",
    notes: "Second arm day of the week, then a short core finisher.",
    exercises: [
      ex("rotatepress", "Rotating Shoulder Press", "Rotate as you press, do not lean back.", "3×8-12", "Shoulders", "14", 75),
      ex("curl", "Incline Curl", "Sit back, arms hang, curl without swinging.", "3×10-12", "Arms", "12", 60),
      ex("curl", "Hammer Curl", "Control the lower.", "3×10-12", "Arms", "16", 60),
      ex("tricepext", "Overhead Triceps Extension", "Stretch behind the head, then lock out.", "3×10-12", "Arms", "16", 75),
      ex("row1arm", "Supported One-Arm Row", "Bench support, pull to the hip.", "3×10-12", "Back", "20", 60, { per: "each arm" }),
      ex("legraise", "Reverse Crunch", "Hips curl up, no swing.", "3×12", "Core", "bodyweight", 45),
      ex("plank", "Plank", "Brace as if someone is about to poke your stomach.", "3×30-45s", "Core", "bodyweight", 45),
      ex("plank", "Dead Bug", "Slow and quiet.", "3×8", "Core", "bodyweight", 45, { per: "each side" }),
    ],
  },
];

export function programmePhase(today) {
  const day = String(today || "");
  if (day >= JANUARY_START) return "january";
  if (day >= DECEMBER_START) return "december";
  return "before";
}

export function suggestedProgramme(today) {
  const phase = programmePhase(today);
  if (phase === "january") {
    return {
      id: `${PROGRAMME_VERSION}-january`,
      phase,
      title: "January arms and core",
      summary: "Three evening sessions: Monday arms and shoulders, Tuesday core and legs, Thursday arms and core. Home dumbbells up to 24 lb, plus bodyweight. Lower-back friendly.",
      weeklyWorkoutTarget: 3,
      workoutDays: JANUARY_DAYS,
    };
  }
  return {
    id: `${PROGRAMME_VERSION}-december`,
    phase: phase === "before" ? "december" : phase,
    title: "December restart",
    summary: "Lighter restart from 21 December: two short sets, easy loads, and core work that does not load the lower back. The full plan starts the week of 4 January.",
    weeklyWorkoutTarget: 3,
    workoutDays: DECEMBER_DAYS,
  };
}

export function programmeAlreadyApplied(workoutDays, today) {
  const suggested = suggestedProgramme(today);
  const keys = new Set((workoutDays || []).map((day) => day && day.key));
  return suggested.workoutDays.every((day) => keys.has(day.key));
}

export function backupCurrentPlan(workoutDays, weeklyWorkoutTarget, savedAt) {
  if (!Array.isArray(workoutDays) || workoutDays.length === 0) return null;
  return {
    savedAt: savedAt || new Date().toISOString(),
    workoutDays,
    weeklyWorkoutTarget: weeklyWorkoutTarget == null ? null : weeklyWorkoutTarget,
  };
}
