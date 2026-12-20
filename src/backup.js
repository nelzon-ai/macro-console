// Full backup shape. Extra keys stay optional so older backups still restore.

export function buildBackupPayload(state) {
  return {
    exportedAt: new Date().toISOString(),
    targets: state.targets ?? null,
    meta: state.meta ?? null,
    history: Array.isArray(state.history) ? state.history : [],
    recipes: Array.isArray(state.recipes) ? state.recipes : [],
    bodyComp: Array.isArray(state.bodyComp) ? state.bodyComp : [],
    measurements: Array.isArray(state.measurements) ? state.measurements : [],
    milestones: Array.isArray(state.milestones) ? state.milestones : [],
    mealTypes: Array.isArray(state.mealTypes) ? state.mealTypes : [],
    supplementGroups: Array.isArray(state.supplementGroups) ? state.supplementGroups : [],
    supplementRules: Array.isArray(state.supplementRules) ? state.supplementRules : [],
    workoutDays: Array.isArray(state.workoutDays) ? state.workoutDays : [],
    weeklyWorkoutTarget: state.weeklyWorkoutTarget ?? null,
    workoutPlanBackups: Array.isArray(state.workoutPlanBackups) ? state.workoutPlanBackups : [],
    today: state.today ?? null,
    days: Array.isArray(state.days) ? state.days : [],
    exerciseWeightLog: Array.isArray(state.exerciseWeightLog) ? state.exerciseWeightLog : [],
    exerciseFeedback: Array.isArray(state.exerciseFeedback) ? state.exerciseFeedback : [],
    nextWeightOverride: state.nextWeightOverride && typeof state.nextWeightOverride === "object" ? state.nextWeightOverride : {},
    photoIndex: Array.isArray(state.photoIndex) ? state.photoIndex : [],
    photos: state.photos && typeof state.photos === "object" ? state.photos : {},
    suppTicks: state.suppTicks ?? null,
  };
}
