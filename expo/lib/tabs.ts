import type { TabAction } from "@/components/tab-action-shared";

/** The lime status lamp: the one accent, shared by the phone tab bars and Quick view. */
export const accent = "#c6f432";
export const accentTint = "#2b3312";

export const tabs = [
  { name: "index", title: "Сегодня", sf: { default: "square.grid.2x2", selected: "square.grid.2x2.fill" }, md: "grid_view" },
  { name: "money", title: "Финансы", sf: { default: "creditcard", selected: "creditcard.fill" }, md: "credit_card" },
  { name: "plan", title: "План", sf: { default: "calendar", selected: "calendar" }, md: "calendar_today" },
  { name: "notes", title: "Заметки", sf: { default: "note.text", selected: "note.text" }, md: "sticky_note_2" },
] as const;

export const tabAction: TabAction = { title: "Создать", sf: "plus", md: "add", web: "add", href: "/new" };
