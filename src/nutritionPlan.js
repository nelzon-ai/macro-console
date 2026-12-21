// Suggested daily numbers from the latest stored weight and body fat.
// These are proposals. Saved targets on the phone are left alone unless the
// person taps to apply a suggestion.

function num(value) {
  const n = Number(value);
  return Number.isFinite(n) ? n : null;
}

export function latestBodySnapshot(bodyComp, history) {
  const scans = [...(bodyComp || [])].filter((row) => row && row.date).sort((a, b) => String(a.date).localeCompare(String(b.date)));
  const lastScan = scans.length ? scans[scans.length - 1] : null;
  const weights = [...(history || [])].filter((row) => row && row.weight != null).sort((a, b) => String(a.date).localeCompare(String(b.date)));
  const lastWeight = weights.length ? weights[weights.length - 1] : null;
  return {
    weightLb: num(lastScan && lastScan.weight) ?? num(lastWeight && lastWeight.weight),
    bodyFatPct: num(lastScan && lastScan.bodyFatPct),
    muscleMass: num(lastScan && lastScan.muscleMass),
    date: (lastScan && lastScan.date) || (lastWeight && lastWeight.date) || null,
  };
}

export function suggestNutrition(snapshot, currentTargets) {
  const weight = num(snapshot && snapshot.weightLb);
  const bodyFat = num(snapshot && snapshot.bodyFatPct);
  const currentCalories = num(currentTargets && currentTargets.calories);
  const currentProtein = num(currentTargets && currentTargets.protein);
  if (weight == null) {
    return {
      ready: false,
      reason: "Log a weigh-in to see a suggestion based on your current weight.",
    };
  }
  const protein = Math.round(Math.min(200, Math.max(140, weight * 0.9)));
  let calories = currentCalories && currentCalories > 0 ? currentCalories : Math.round(weight * 12);
  if (bodyFat != null && bodyFat >= 22 && currentCalories) {
    calories = currentCalories;
  } else if (bodyFat != null && bodyFat < 18) {
    calories = Math.round((currentCalories || weight * 13) + 100);
  }
  const fat = Math.round((calories * 0.28) / 9);
  const carbs = Math.max(120, Math.round((calories - protein * 4 - fat * 9) / 4));
  return {
    ready: true,
    suggestion: true,
    calories,
    protein,
    carbs,
    fat,
    fiber: 30,
    water: (currentTargets && currentTargets.water) || 2500,
    steps: (currentTargets && currentTargets.steps) || 8000,
    note: "Suggestion only. Your saved targets stay as they are until you tap Apply suggestion.",
    why: bodyFat != null && bodyFat >= 22
      ? "Keep calories near the current target so the flatter stomach stays, and raise protein to support arm and core training."
      : "Protein stays high for muscle, with calories around maintenance so training can recover.",
    unchangedCalories: currentCalories,
    unchangedProtein: currentProtein,
  };
}
