// Display-only unit labels. Callers keep storing centimetres and pounds.
// Nothing here writes logs, plans, or sync state.

const CM_PER_INCH = 2.54;
const LB_PER_KG = 1 / 0.45359237;
const LB_PER_STONE = 14;

export function round1(value) {
  const rounded = Math.round(Number(value) * 10) / 10;
  return Object.is(rounded, -0) ? 0 : rounded;
}

function numeric(value) {
  if (value == null || value === "") return null;
  if (typeof value === "boolean") return null;
  if (typeof value === "string") {
    const trimmed = value.trim();
    if (!trimmed) return null;
    const n = Number(trimmed);
    return Number.isFinite(n) ? n : null;
  }
  const n = Number(value);
  return Number.isFinite(n) ? n : null;
}

function countText(rounded) {
  return Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(1);
}

export function normalizeWeightUnit(unit) {
  const text = String(unit == null ? "" : unit).trim().toLowerCase();
  if (text === "kg" || text === "kgs" || text === "kilogram" || text === "kilograms") return "kg";
  if (text === "st" || text === "stone" || text === "stones") return "st";
  return "lb";
}

// Pounds, before display rounding. Kilograms and stone convert; pounds pass through.
export function toPounds(value, unit = "lb") {
  const n = numeric(value);
  if (n == null) return null;
  const kind = normalizeWeightUnit(unit);
  if (kind === "kg") return n * LB_PER_KG;
  if (kind === "st") return n * LB_PER_STONE;
  return n;
}

export function toRoundedPounds(value, unit = "lb") {
  const pounds = toPounds(value, unit);
  if (pounds == null) return null;
  return round1(pounds);
}

function stoneFromRoundedPounds(roundedLb) {
  const abs = Math.abs(roundedLb);
  let stones = Math.floor(abs / LB_PER_STONE + 1e-8);
  let rem = round1(abs - stones * LB_PER_STONE);
  if (rem >= LB_PER_STONE) {
    stones += 1;
    rem = 0;
  }
  return { stones, rem };
}

export function formatStonePounds(value, unit = "lb") {
  const rounded = toRoundedPounds(value, unit);
  if (rounded == null) return "";
  const { stones, rem } = stoneFromRoundedPounds(rounded);
  return `${stones} st ${rem.toFixed(1)} lb`;
}

function signPrefix(rounded, signed) {
  if (rounded < 0) return "-";
  if (signed && rounded > 0) return "+";
  return "";
}

// { pounds: "183.8 lb", stone: "(13 st 1.8 lb)", text: "183.8 lb (13 st 1.8 lb)" }
// options.signed adds a plus on gains. options.suffix is inserted after "lb" ("/wk").
export function bodyWeightDisplay(value, unit = "lb", options = {}) {
  const rounded = toRoundedPounds(value, unit);
  if (rounded == null) return null;
  const sign = signPrefix(rounded, !!options.signed);
  const suffix = options.suffix || "";
  const pounds = `${sign}${countText(Math.abs(rounded))} lb${suffix}`;
  const stone = `(${formatStonePounds(Math.abs(rounded))})`;
  return { pounds, stone, text: `${pounds} ${stone}` };
}

export function formatBodyWeight(value, unit = "lb", options = {}) {
  const display = bodyWeightDisplay(value, unit, options);
  return display ? display.text : "";
}

export function weightUnitOf(entry) {
  if (!entry || typeof entry !== "object") return "lb";
  const tagged = entry.weightUnit != null ? entry.weightUnit : entry.weight_unit;
  if (tagged != null && String(tagged).trim() !== "") return normalizeWeightUnit(tagged);
  if ((entry.weight == null || entry.weight === "") && entry.weightKg != null && entry.weightKg !== "") return "kg";
  return "lb";
}

// Reads a stored weigh-in without changing it. weightKg is used only when weight is absent.
export function bodyWeightSource(entry) {
  if (!entry || typeof entry !== "object") return { value: null, unit: "lb" };
  const unit = weightUnitOf(entry);
  if (unit === "kg" && (entry.weight == null || entry.weight === "") && entry.weightKg != null && entry.weightKg !== "") {
    return { value: entry.weightKg, unit: "kg" };
  }
  return { value: entry.weight, unit };
}

export function formatCm(value) {
  const n = numeric(value);
  if (n == null) return "";
  return countText(round1(n));
}

export function formatInches(value) {
  const n = numeric(value);
  if (n == null) return "";
  return round1(n / CM_PER_INCH).toFixed(1);
}

export function circumferenceDisplay(value) {
  const cm = formatCm(value);
  const inches = formatInches(value);
  if (!cm || !inches) return null;
  return { cm: `${cm} cm`, inches: `(${inches} in)`, text: `${cm} cm (${inches} in)` };
}

export function formatCircumference(value) {
  const display = circumferenceDisplay(value);
  return display ? display.text : "";
}
