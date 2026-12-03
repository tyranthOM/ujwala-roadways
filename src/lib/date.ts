function padTwo(value: number): string {
  return String(value).padStart(2, "0");
}

export function getTodayDDMM(): string {
  const now = new Date();
  return `${padTwo(now.getDate())}/${padTwo(now.getMonth() + 1)}`;
}

export function getTodayISO(): string {
  const now = new Date();
  return `${now.getFullYear()}-${padTwo(now.getMonth() + 1)}-${padTwo(now.getDate())}`;
}

export function isoToDDMM(isoDate: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate.trim());
  if (!match) return "";
  return `${match[3]}/${match[2]}`;
}

export function ddmmToISO(ddmm: string): string {
  const match = /^(\d{1,2})\/(\d{1,2})$/.exec(ddmm.trim());
  if (!match) return getTodayISO();
  const day = Number(match[1]);
  const month = Number(match[2]);
  if (month < 1 || month > 12 || day < 1 || day > 31) {
    return getTodayISO();
  }
  const year = new Date().getFullYear();
  return `${year}-${padTwo(month)}-${padTwo(day)}`;
}
