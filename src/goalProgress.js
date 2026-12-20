// Progress toward arms, core, and consistency. Reads stored logs only.

function datesOf(rows, pred) {
  return new Set((rows || []).filter(pred).map((row) => row.date).filter(Boolean));
}

export function loggingStreak(history, today) {
  const logged = datesOf(history, (row) => row && row.calories > 0);
  let streak = 0;
  const [y, m, d] = String(today || "").split("-").map(Number);
  if (!y) return 0;
  for (let i = 0; i < 400; i++) {
    const date = new Date(y, m - 1, d - i);
    const stamp = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
    if (logged.has(stamp)) streak += 1;
    else if (i === 0) continue;
    else break;
  }
  return streak;
}

export function workoutStreak(history, exerciseLog, today) {
  const trained = datesOf(history, (row) => row && row.workoutDone);
  for (const entry of exerciseLog || []) {
    if (entry && entry.date) trained.add(entry.date);
  }
  let streak = 0;
  const [y, m, d] = String(today || "").split("-").map(Number);
  if (!y) return 0;
  for (let i = 0; i < 400; i++) {
    const date = new Date(y, m - 1, d - i);
    const stamp = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
    if (trained.has(stamp)) streak += 1;
    else if (i === 0) continue;
    else break;
  }
  return streak;
}

function latestAndFirst(entries, key) {
  const rows = (entries || []).filter((row) => row && row[key] != null && Number.isFinite(Number(row[key])))
    .sort((a, b) => String(a.date).localeCompare(String(b.date)));
  if (!rows.length) return { first: null, latest: null, delta: null };
  const first = Number(rows[0][key]);
  const latest = Number(rows[rows.length - 1][key]);
  return { first, latest, delta: Math.round((latest - first) * 10) / 10 };
}

export function goalCards({ history, bodyComp, measurements, exerciseLog, workoutDays, today }) {
  const arm = latestAndFirst(measurements, "arm");
  const waist = latestAndFirst(measurements, "waist");
  const muscle = latestAndFirst(bodyComp, "muscleMass");
  const weight = latestAndFirst(
    [...(bodyComp || []), ...(history || [])].filter((row) => row && row.weight != null),
    "weight",
  );
  const weekAgo = (() => {
    const [y, m, d] = String(today || "").split("-").map(Number);
    const date = new Date(y, m - 1, d - 6);
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
  })();
  const names = new Map();
  for (const day of workoutDays || []) {
    for (const ex of (day && day.exercises) || []) {
      if (ex && ex.name) names.set(ex.name, ex.tag || "");
    }
  }
  let armSets = 0;
  let coreSets = 0;
  for (const entry of exerciseLog || []) {
    if (!entry || !entry.date || entry.date < weekAgo) continue;
    const tag = names.get(entry.exercise) || "";
    if (tag === "Arms" || tag === "Shoulders") armSets += 1;
    if (tag === "Core") coreSets += 1;
  }
  return {
    loggingStreak: loggingStreak(history, today),
    workoutStreak: workoutStreak(history, exerciseLog, today),
    arm,
    waist,
    muscle,
    weight,
    armSets,
    coreSets,
  };
}
