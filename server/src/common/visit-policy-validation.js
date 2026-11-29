// Shared by runtime TypeScript and the standalone importer; no dist dependency.
const isObject = v => typeof v === 'object' && v !== null && !Array.isArray(v);
const integer = v => Number.isSafeInteger(v) && v >= 0;
function isDateOnly(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value) || value.startsWith('0000')) return false;
  const date = new Date(`${value}T00:00:00.000Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}
function isValidVisitPolicy(value) {
  if (!isObject(value) || value.version !== 1 ||
      Object.keys(value).some(k => !['version', 'admission', 'targetAgeYears', 'booking',
        'guardianRequired', 'confirmationRequired', 'requiresReview', 'closedDates'].includes(k))) return false;
  if (value.admission !== undefined && (!isObject(value.admission) ||
      Object.keys(value.admission).length !== 1 || !integer(value.admission.birthYearMax) ||
      value.admission.birthYearMax < 1900 || value.admission.birthYearMax > 9999)) return false;
  if (value.targetAgeYears !== undefined && (!isObject(value.targetAgeYears) ||
      Object.keys(value.targetAgeYears).some(k => !['min', 'max'].includes(k)) ||
      !integer(value.targetAgeYears.min) || !integer(value.targetAgeYears.max) ||
      value.targetAgeYears.min > value.targetAgeYears.max || value.targetAgeYears.max > 120)) return false;
  if (value.booking !== undefined && (typeof value.booking !== 'string' || !['required', 'recommended', 'capacity_walk_in', 'separate_admission'].includes(value.booking))) return false;
  if (value.guardianRequired !== undefined && typeof value.guardianRequired !== 'boolean') return false;
  if (value.requiresReview !== undefined && typeof value.requiresReview !== 'boolean') return false;
  if (value.confirmationRequired !== undefined && (!Array.isArray(value.confirmationRequired) ||
      value.confirmationRequired.length > 20 || value.confirmationRequired.some(v =>
        typeof v !== 'string' || !v.trim() || v.length > 1000))) return false;
  if (value.closedDates !== undefined && (!Array.isArray(value.closedDates) ||
      value.closedDates.length > 366 || !value.closedDates.every(isDateOnly))) return false;
  return true;
}
function isValidVisitNotes(value) {
  return Array.isArray(value) && value.length <= 20 && value.every(v =>
    typeof v === 'string' && Boolean(v.trim()) && v.length <= 1000);
}
module.exports = { isValidVisitPolicy, isValidVisitNotes };
