/**
 * Locale-independent date formatting.
 *
 * Intl.DateTimeFormat output differs between Node versions, ICU builds and
 * browsers. A "last updated" line that reads one way in the prerendered HTML and
 * another after React mounts is a needless mismatch, so the month names are
 * spelled out here and shared by both renderers.
 */
const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

/** '2026-12-06' -> '6 December 2026' */
export function formatDate(iso) {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(iso || ''));
  if (!m) return String(iso || '');
  return `${Number(m[3])} ${MONTHS[Number(m[2]) - 1]} ${m[1]}`;
}
