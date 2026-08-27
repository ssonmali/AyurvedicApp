/** Date helpers kept pure and timezone-explicit so they are unit-testable. */
export const startOfDay = (date: Date): Date =>
  new Date(date.getFullYear(), date.getMonth(), date.getDate());

export const isSameDay = (a: Date, b: Date): boolean =>
  startOfDay(a).getTime() === startOfDay(b).getTime();

export const monthKey = (iso: string): string => iso.slice(0, 7); // YYYY-MM

export const formatMonthLabel = (key: string, locale = 'en-IN'): string => {
  const [year, month] = key.split('-');
  const date = new Date(Number(year), Number(month) - 1, 1);
  return date.toLocaleDateString(locale, {month: 'long', year: 'numeric'});
};

export const isPast = (iso: string, now: number = Date.now()): boolean =>
  new Date(iso).getTime() < now;

/** Half-open interval overlap: [aStart, aEnd) vs [bStart, bEnd). */
export const overlaps = (
  aStart: string,
  aEnd: string,
  bStart: string,
  bEnd: string,
): boolean =>
  new Date(aStart).getTime() < new Date(bEnd).getTime() &&
  new Date(bStart).getTime() < new Date(aEnd).getTime();
