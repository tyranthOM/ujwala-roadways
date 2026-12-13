const MONTH_NAMES = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

function padTwo(n: number): string {
  return String(n).padStart(2, "0");
}

export function getTodayISO(): string {
  const now = new Date();
  return `${now.getFullYear()}-${padTwo(now.getMonth() + 1)}-${padTwo(now.getDate())}`;
}

export function getCurrentMonthKey(): string {
  const now = new Date();
  return `${now.getFullYear()}-${padTwo(now.getMonth() + 1)}`;
}

export function shiftMonthKey(monthKey: string, delta: number): string {
  const [yearStr, monthStr] = monthKey.split("-");
  const date = new Date(Number(yearStr), Number(monthStr) - 1 + delta, 1);
  return `${date.getFullYear()}-${padTwo(date.getMonth() + 1)}`;
}

export function formatMonthTitle(monthKey: string): string {
  const [yearStr, monthStr] = monthKey.split("-");
  const monthIdx = Number(monthStr) - 1;
  const name = MONTH_NAMES[monthIdx] ?? monthStr;
  return `${name} ${yearStr}`;
}

export function getDaysInMonth(monthKey: string): string[] {
  const [yearStr, monthStr] = monthKey.split("-");
  const year = Number(yearStr);
  const month = Number(monthStr);
  if (!Number.isFinite(year) || !Number.isFinite(month)) return [];
  const lastDay = new Date(year, month, 0).getDate();
  const days: string[] = [];
  for (let d = 1; d <= lastDay; d += 1) {
    days.push(`${year}-${padTwo(month)}-${padTwo(d)}`);
  }
  return days;
}

export function isDateInMonth(isoDate: string, monthKey: string): boolean {
  return isoDate.startsWith(`${monthKey}-`);
}

export function formatDisplayDate(isoDate: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate.trim());
  if (!match) return isoDate;
  return `${match[3]}/${match[2]}/${match[1]}`;
}

export function formatShortDayMonth(isoDate: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate.trim());
  if (!match) return isoDate;
  const monthIdx = Number(match[2]) - 1;
  const monthShort = (MONTH_NAMES[monthIdx] ?? match[2]).slice(0, 3);
  return `${Number(match[3])} ${monthShort}`;
}
