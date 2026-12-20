// Fast logging helpers. They build the next day object and do not write storage.

export function recentLoggedFoods(dayRecords, currentFoods, limit = 8) {
  const seen = new Set();
  const out = [];
  const push = (food) => {
    if (!food || !food.name) return;
    const key = String(food.name).trim().toLowerCase();
    if (!key || seen.has(key)) return;
    seen.add(key);
    out.push({
      name: String(food.name).trim(),
      calories: Number(food.calories) || 0,
      protein: Number(food.protein) || 0,
      carbs: Number(food.carbs) || 0,
      fat: Number(food.fat) || 0,
      fiber: Number(food.fiber) || 0,
      mealType: food.mealType || "",
    });
  };
  for (const food of currentFoods || []) push(food);
  const days = [...(dayRecords || [])].sort((a, b) => String(b.date || "").localeCompare(String(a.date || "")));
  for (const rec of days) {
    for (const food of (rec && rec.day && rec.day.foods) || []) push(food);
    if (out.length >= limit) break;
  }
  return out.slice(0, limit);
}

export function cloneFoodsForDay(foods, makeId) {
  return (foods || []).filter((food) => food && food.name).map((food) => ({
    id: makeId(),
    name: food.name,
    calories: Number(food.calories) || 0,
    protein: Number(food.protein) || 0,
    carbs: Number(food.carbs) || 0,
    fat: Number(food.fat) || 0,
    fiber: Number(food.fiber) || 0,
    mealType: food.mealType || undefined,
    components: Array.isArray(food.components) ? food.components.map((item) => ({ ...item, id: makeId() })) : undefined,
  }));
}

export function quickAddFood({ name, calories, protein }, makeId) {
  const kcal = Number(calories);
  if (!Number.isFinite(kcal) || kcal < 0) return null;
  return {
    id: makeId(),
    name: String(name || "Quick add").trim() || "Quick add",
    calories: Math.round(kcal),
    protein: Math.round(Number(protein) || 0),
    carbs: 0,
    fat: 0,
    fiber: 0,
  };
}

export function missedLogDates(history, today, lookback = 7) {
  const logged = new Set((history || []).filter((row) => row && row.calories > 0).map((row) => row.date));
  const missed = [];
  const [y, m, d] = String(today || "").split("-").map(Number);
  if (!y) return missed;
  for (let i = 1; i <= lookback; i++) {
    const date = new Date(y, m - 1, d - i);
    const stamp = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
    if (!logged.has(stamp)) missed.push(stamp);
  }
  return missed;
}

export function catchUpCopy(missed) {
  if (!missed || missed.length === 0) return "";
  if (missed.length === 1) return "Yesterday is still blank. A rough log is enough — you can tidy it later.";
  return `${missed.length} recent days are blank. Catch up one day at a time, even with a rough total.`;
}
