const NB = "\u202f";
const WD = ["вс", "пн", "вт", "ср", "чт", "пт", "сб"];
const MONTHS = ["января", "февраля", "марта", "апреля", "мая", "июня", "июля", "августа", "сентября", "октября", "ноября", "декабря"];
const DAYS = ["воскресенье", "понедельник", "вторник", "среда", "четверг", "пятница", "суббота"];

export function group(n: number): string {
  return Math.round(Math.abs(n)).toString().replace(/\B(?=(\d{3})+(?!\d))/g, NB);
}

/** Whole rubles, grouped the way people say them; `signed` adds + or − in front. */
export function money(n: number, signed = false): string {
  const sign = signed ? (n < 0 ? "−" : "+") : n < 0 ? "−" : "";
  return `${sign}${group(n)}${NB}₽`;
}

const pad = (n: number) => String(n).padStart(2, "0");
export const time = (d: Date) => `${pad(d.getHours())}:${pad(d.getMinutes())}`;
export const weekday = (d: Date) => WD[d.getDay()] ?? "";
export const longDate = (d: Date) => `${DAYS[d.getDay()] ?? ""}, ${d.getDate()} ${MONTHS[d.getMonth()] ?? ""}`;
export const shortDate = (d: Date) => `${d.getDate()} ${(MONTHS[d.getMonth()] ?? "").slice(0, 3)}`;

export function dayStart(d: Date): Date {
  const x = new Date(d);
  x.setHours(0, 0, 0, 0);
  return x;
}
export const dayDiff = (a: Date, b: Date) => Math.round((dayStart(a).getTime() - dayStart(b).getTime()) / 86400000);
export const sameDay = (a: Date, b: Date) => dayDiff(a, b) === 0;

/** When something is, relative to now, in the fewest words. */
export function when(d: Date, now: Date): string {
  const min = Math.round((d.getTime() - now.getTime()) / 60000);
  if (min < 0) {
    const ago = -min;
    if (ago < 1) return "сейчас";
    if (ago < 60) return `${ago} мин назад`;
    if (ago < 60 * 24 && sameDay(d, now)) return `${Math.floor(ago / 60)} ч назад`;
    if (dayDiff(d, now) === -1) return "вчера";
    return shortDate(d);
  }
  if (min < 1) return "сейчас";
  if (min < 60) return `через ${min} мин`;
  const days = dayDiff(d, now);
  if (days === 0) return time(d);
  if (days === 1) return `завтра ${time(d)}`;
  return `${weekday(d)} ${time(d)}`;
}
