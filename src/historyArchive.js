// Inventory and restore helpers. Restoring never drops a record that is already
// on the phone unless the incoming backup is a fuller copy of that same row.

export function recordCounts(source) {
  const days = Array.isArray(source && source.days) ? source.days : [];
  const foods = days.reduce((n, rec) => n + (((rec && rec.day && rec.day.foods) || []).length), 0);
  return {
    history: Array.isArray(source && source.history) ? source.history.length : 0,
    days: days.length,
    foods,
    recipes: Array.isArray(source && source.recipes) ? source.recipes.length : 0,
    bodyComp: Array.isArray(source && source.bodyComp) ? source.bodyComp.length : 0,
    measurements: Array.isArray(source && source.measurements) ? source.measurements.length : 0,
    exerciseWeightLog: Array.isArray(source && source.exerciseWeightLog) ? source.exerciseWeightLog.length : 0,
    photoIndex: Array.isArray(source && source.photoIndex) ? source.photoIndex.length : 0,
    photos: source && source.photos && typeof source.photos === "object" ? Object.keys(source.photos).length : 0,
    milestones: Array.isArray(source && source.milestones) ? source.milestones.length : 0,
    supplementGroups: Array.isArray(source && source.supplementGroups) ? source.supplementGroups.length : 0,
  };
}

export function countsMatchOrGrow(before, after) {
  const keys = Object.keys(before || {});
  return keys.every((key) => Number(after && after[key]) >= Number(before[key] || 0));
}

function byDate(list) {
  const map = new Map();
  for (const row of list || []) {
    if (row && row.date) map.set(row.date, row);
  }
  return map;
}

function unionByDate(local, incoming) {
  const map = byDate(local);
  for (const row of incoming || []) {
    if (!row || !row.date) continue;
    if (!map.has(row.date)) map.set(row.date, row);
    else map.set(row.date, { ...map.get(row.date), ...row });
  }
  return [...map.values()].sort((a, b) => String(a.date).localeCompare(String(b.date)));
}

function unionById(local, incoming, keyFn) {
  const map = new Map();
  for (const row of local || []) {
    const key = keyFn(row);
    if (key) map.set(key, row);
  }
  for (const row of incoming || []) {
    const key = keyFn(row);
    if (!key) continue;
    if (!map.has(key)) map.set(key, row);
    else map.set(key, { ...map.get(key), ...row });
  }
  return [...map.values()];
}

function dayFoodCount(rec) {
  return (((rec && rec.day && rec.day.foods) || []).length);
}

export function restoreKeepingHistory(current, incoming) {
  const next = { ...(current || {}) };
  if (!incoming || typeof incoming !== "object") return next;
  next.history = unionByDate(current && current.history, incoming.history);
  next.bodyComp = unionByDate(current && current.bodyComp, incoming.bodyComp);
  next.measurements = unionByDate(current && current.measurements, incoming.measurements);
  next.recipes = unionById(current && current.recipes, incoming.recipes, (row) => (row && (row.id || String(row.name || "").toLowerCase())) || "");
  next.exerciseWeightLog = unionById(current && current.exerciseWeightLog, incoming.exerciseWeightLog, (row) => (row && (row.id || `${row.date}:${row.exercise}:${row.setNumber || ""}`)) || "");
  next.photoIndex = unionById(current && current.photoIndex, incoming.photoIndex, (row) => (row && row.id) || "");
  next.photos = { ...((current && current.photos) || {}), ...((incoming && incoming.photos) || {}) };
  const dayMap = new Map();
  for (const rec of (current && current.days) || []) {
    if (rec && rec.date) dayMap.set(rec.date, rec);
  }
  for (const rec of (incoming && incoming.days) || []) {
    if (!rec || !rec.date) continue;
    const prev = dayMap.get(rec.date);
    if (!prev || dayFoodCount(rec) >= dayFoodCount(prev)) dayMap.set(rec.date, rec);
  }
  if (incoming.today && incoming.today.date && incoming.today.day) {
    const prev = dayMap.get(incoming.today.date);
    if (!prev || dayFoodCount({ day: incoming.today.day }) >= dayFoodCount(prev)) {
      dayMap.set(incoming.today.date, { date: incoming.today.date, day: incoming.today.day, updatedAt: incoming.today.updatedAt || null });
    }
  }
  next.days = [...dayMap.values()].sort((a, b) => String(a.date).localeCompare(String(b.date)));
  if (incoming.targets) next.targets = incoming.targets;
  if (incoming.meta) next.meta = { ...((current && current.meta) || {}), ...incoming.meta };
  if (Array.isArray(incoming.milestones)) next.milestones = incoming.milestones;
  if (Array.isArray(incoming.mealTypes)) next.mealTypes = incoming.mealTypes;
  if (Array.isArray(incoming.supplementGroups)) next.supplementGroups = incoming.supplementGroups;
  if (Array.isArray(incoming.supplementRules)) next.supplementRules = incoming.supplementRules;
  if (Array.isArray(incoming.workoutDays) && incoming.workoutDays.length) next.workoutDays = incoming.workoutDays;
  if (incoming.weeklyWorkoutTarget != null) next.weeklyWorkoutTarget = incoming.weeklyWorkoutTarget;
  if (Array.isArray(incoming.workoutPlanBackups)) {
    next.workoutPlanBackups = unionById(current && current.workoutPlanBackups, incoming.workoutPlanBackups, (row) => `${row && row.savedAt}|${JSON.stringify(row && row.workoutDays)}`);
  }
  return next;
}

export function historyRows(history) {
  return [...(history || [])].filter((row) => row && row.date).sort((a, b) => String(b.date).localeCompare(String(a.date)));
}

export function dayDetail(days, date) {
  return (days || []).find((rec) => rec && rec.date === date) || null;
}
