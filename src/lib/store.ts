import { useEffect, useState, useSyncExternalStore } from "react";

import { dayStart } from "./format";

export type IconName =
  | "bell" | "card" | "calendar" | "note" | "alert" | "cash" | "cart" | "car" | "coffee" | "bag" | "pills"
  | "basket" | "leaf" | "briefcase" | "bank" | "lock" | "swap" | "grid";

export type Reminder = { id: string; title: string; at: Date; done: boolean };
export type CalEvent = { id: string; title: string; start: Date; end: Date; place?: string };
export type Note = { id: string; title: string; body: string; updated: Date; archived: boolean };
export type Account = { id: string; name: string; icon: IconName; balance: number };
export type Op = { id: string; title: string; category: string; icon: IconName; amount: number; accountId: string; at: Date };
export type AgentAction = { id: string; text: string; icon: IconName; at: Date; failed?: boolean };
export type Pending = { id: string; title: string; detail: string; amount: number; from: string; to: string };

export type State = {
  reminders: Reminder[];
  events: CalEvent[];
  notes: Note[];
  accounts: Account[];
  ops: Op[];
  actions: AgentAction[];
  pending: Pending[];
};

let counter = 0;
const uid = () => `x${Date.now().toString(36)}${counter++}`;

// The sample data is built on first use, in the browser: it is dated from the moment the page opens.
function seed(): State {
  const now = new Date();
  const inMin = (m: number) => new Date(now.getTime() + m * 60000);
  const on = (dayOffset: number, h: number, m = 0) => {
    const d = dayStart(now);
    d.setDate(d.getDate() + dayOffset);
    d.setHours(h, m);
    return d;
  };

  // A believable month of spending: seeded, so it is the same at every visit.
  let s = 42;
  const rnd = () => (s = (s * 1664525 + 1013904223) % 4294967296) / 4294967296;
  const kinds: [string, string, IconName, number, number, string][] = [
    ["Пятёрочка", "Продукты", "cart", 420, 2600, "main"],
    ["Яндекс Такси", "Транспорт", "car", 190, 720, "main"],
    ["Кофемания", "Кафе", "coffee", 280, 940, "main"],
    ["Ozon", "Покупки", "bag", 600, 5400, "sber"],
    ["Аптека", "Здоровье", "pills", 230, 1500, "main"],
    ["Самокат", "Продукты", "basket", 350, 1800, "main"],
    ["Рынок", "Продукты", "leaf", 300, 1400, "cash"],
  ];
  const ops: Op[] = [];
  for (let day = 0; day < 28; day++) {
    if (rnd() < 0.14) continue;
    const count = 1 + Math.floor(rnd() * 3);
    for (let i = 0; i < count; i++) {
      const kind = kinds[Math.floor(rnd() * kinds.length)];
      if (!kind) continue;
      const [title, category, icon, min, max, accountId] = kind;
      const at = on(-day, 9 + Math.floor(rnd() * 12), Math.floor(rnd() * 60));
      if (at > now) continue;
      ops.push({ id: uid(), title, category, icon, amount: -Math.round((min + rnd() * (max - min)) / 10) * 10, accountId, at });
    }
  }
  ops.push({ id: uid(), title: "Зарплата", category: "Доход", icon: "cash", amount: 145000, accountId: "main", at: on(-3, 10, 2) });
  ops.push({ id: uid(), title: "Фриланс", category: "Доход", icon: "briefcase", amount: 38000, accountId: "sber", at: on(-17, 16, 40) });
  ops.sort((a, b) => b.at.getTime() - a.at.getTime());

  return {
    reminders: [
      { id: "r0", title: "Выпить витамины", at: inMin(-150), done: true },
      { id: "r1", title: "Позвонить в сервис по ноутбуку", at: inMin(40), done: false },
      { id: "r2", title: "Оплатить интернет", at: inMin(190), done: false },
      { id: "r3", title: "Забрать документы", at: on(1, 9), done: false },
      { id: "r4", title: "Продлить домен", at: on(2, 12), done: false },
      { id: "r5", title: "Поздравить Лену", at: on(4, 10), done: false },
    ],
    events: [
      { id: "e0", title: "Ревью спринта", start: on(-1, 11), end: on(-1, 12), place: "Zoom" },
      { id: "e1", title: "Созвон с Маратом", start: inMin(95), end: inMin(155), place: "Google Meet" },
      { id: "e2", title: "Стоматолог", start: on(1, 14), end: on(1, 15, 30), place: "ул. Гагарина, 12" },
      { id: "e3", title: "Тренировка", start: on(2, 19), end: on(2, 20, 30), place: "Зал на Пушкина" },
      { id: "e4", title: "Ужин с родителями", start: on(3, 19), end: on(3, 21) },
      { id: "e5", title: "Планёрка", start: on(5, 10), end: on(5, 10, 45), place: "Офис" },
    ],
    notes: [
      { id: "n1", title: "Идеи для отпуска", body: "Грузия в мае: Тбилиси 3 дня, Казбеги 2 дня. Проверить билеты через Стамбул.", updated: inMin(-300), archived: false },
      { id: "n2", title: "Пароль от Wi‑Fi на даче", body: "Сеть Dacha_5G, роутер в прихожей. Перезагружать раз в месяц.", updated: on(-1, 18, 20), archived: false },
      { id: "n3", title: "Книги на зиму", body: "«Думай медленно… решай быстро», «Проект „Аве Мария“», перечитать «Мастера».", updated: on(-2, 21, 5), archived: false },
      { id: "n4", title: "Замеры кухни", body: "Стена 3,42 м. Высота до вытяжки 2,10. Столешница 60 см.", updated: on(-6, 12, 0), archived: false },
      { id: "n5", title: "Подарок маме", body: "Плед и сертификат в спа.", updated: on(-20, 9, 0), archived: true },
    ],
    accounts: [
      { id: "main", name: "Тинькофф", icon: "card", balance: 84320 },
      { id: "sber", name: "Сбер", icon: "bank", balance: 12740 },
      { id: "cash", name: "Наличные", icon: "cash", balance: 6500 },
      { id: "save", name: "Накопления", icon: "lock", balance: 310000 },
    ],
    ops,
    actions: [
      { id: "a1", text: "Создала напоминание «Оплатить интернет»", icon: "bell", at: inMin(-12) },
      { id: "a2", text: "Записала расход 640 ₽ в «Кафе»", icon: "card", at: inMin(-55) },
      { id: "a3", text: "Добавила событие «Стоматолог»", icon: "calendar", at: inMin(-180) },
      { id: "a4", text: "Сохранила заметку «Идеи для отпуска»", icon: "note", at: inMin(-300) },
      { id: "a5", text: "Не получила курс валют", icon: "alert", at: inMin(-420), failed: true },
      { id: "a6", text: "Перенесла «Тренировку» на 19:00", icon: "calendar", at: on(-1, 20, 14) },
      { id: "a7", text: "Записала доход 145 000 ₽", icon: "cash", at: on(-3, 10, 2) },
    ],
    pending: [{ id: "p1", title: "Перевод 15 000 ₽", detail: "Тинькофф → Накопления", amount: 15000, from: "main", to: "save" }],
  };
}

let state: State | undefined;
const get = (): State => (state ??= seed());

const listeners = new Set<() => void>();
function set(next: Partial<State>) {
  state = { ...get(), ...next };
  listeners.forEach((l) => l());
}
const subscribe = (l: () => void) => {
  listeners.add(l);
  return () => {
    listeners.delete(l);
  };
};

/** Every screen reads its data here, so swapping the sample data for Aria's API touches this module only. */
export function useStore(): State {
  return useSyncExternalStore(subscribe, get, get);
}

/** The current time, refreshed twice a minute, for "через 40 мин" and what is next. */
export function useNow(): Date {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 30000);
    return () => clearInterval(id);
  }, []);
  return now;
}

export const actions = {
  toggleReminder(id: string) {
    set({ reminders: get().reminders.map((r) => (r.id === id ? { ...r, done: !r.done } : r)) });
  },
  addReminder(title: string, at: Date) {
    set({ reminders: [...get().reminders, { id: uid(), title, at, done: false }] });
  },
  saveNote(id: string | undefined, title: string, body: string) {
    const updated = new Date();
    if (id) set({ notes: get().notes.map((n) => (n.id === id ? { ...n, title, body, updated } : n)) });
    else set({ notes: [{ id: uid(), title, body, updated, archived: false }, ...get().notes] });
  },
  archiveNote(id: string, archived: boolean) {
    set({ notes: get().notes.map((n) => (n.id === id ? { ...n, archived } : n)) });
  },
  addExpense(title: string, amount: number, accountId: string) {
    set({
      ops: [{ id: uid(), title, category: "Разное", icon: "card", amount: -amount, accountId, at: new Date() }, ...get().ops],
      accounts: get().accounts.map((a) => (a.id === accountId ? { ...a, balance: a.balance - amount } : a)),
    });
  },
  /** Both sides of a transfer land in one update, so a balance never shows half of it. */
  confirm(id: string) {
    const p = get().pending.find((x) => x.id === id);
    if (!p) return;
    set({
      pending: get().pending.filter((x) => x.id !== id),
      accounts: get().accounts.map((a) =>
        a.id === p.from ? { ...a, balance: a.balance - p.amount } : a.id === p.to ? { ...a, balance: a.balance + p.amount } : a,
      ),
      actions: [{ id: uid(), text: `Выполнила: ${p.title.toLowerCase()}`, icon: "swap", at: new Date() }, ...get().actions],
    });
  },
  reject(id: string) {
    set({ pending: get().pending.filter((x) => x.id !== id) });
  },
};

export const __peek = get;
