/** Display helpers for API dates (ISO / date-only). Locale: Spanish. */

function parseDate(value: string | Date): Date | null {
  if (value instanceof Date) {
    return Number.isNaN(value.getTime()) ? null : value;
  }

  const trimmed = value.trim();
  if (!trimmed) return null;

  // Date-only (YYYY-MM-DD…) — avoid UTC timezone shifting the day
  if (/^\d{4}-\d{2}-\d{2}/.test(trimmed) && !trimmed.includes('T')) {
    const [y, m, d] = trimmed.slice(0, 10).split('-').map(Number);
    return new Date(y, m - 1, d);
  }

  // ISO with time — if it's midnight UTC from a date-only backend value, treat as date-only
  if (/^\d{4}-\d{2}-\d{2}T00:00:00(\.0+)?(Z|[+-]00:00)?$/.test(trimmed)) {
    const [y, m, d] = trimmed.slice(0, 10).split('-').map(Number);
    return new Date(y, m - 1, d);
  }

  const date = new Date(trimmed);
  return Number.isNaN(date.getTime()) ? null : date;
}

/** e.g. "14 jul 2026" */
export function formatDate(
  value?: string | Date | null,
  fallback = '—',
): string {
  if (value == null || value === '') return fallback;
  const date = parseDate(value);
  if (!date) return fallback;

  return date.toLocaleDateString('es', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

/** e.g. "14 jul 2026, 15:42" */
export function formatDateTime(
  value?: string | Date | null,
  fallback = '—',
): string {
  if (value == null || value === '') return fallback;
  const date = parseDate(value);
  if (!date) return fallback;

  return date.toLocaleString('es', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

/** e.g. "14 jul 2026 — 31 dic 2040" */
export function formatDateRange(
  from?: string | Date | null,
  to?: string | Date | null,
  fallback = '—',
): string {
  if (!from && !to) return fallback;
  return `${formatDate(from)} — ${formatDate(to)}`;
}
