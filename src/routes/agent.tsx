import { createFileRoute } from "@tanstack/react-router";
import { Bell, BrainCircuit, CalendarDays, CreditCard, Database, Send, StickyNote, Zap, type LucideIcon } from "lucide-react";

import { Lamp, Num, Panel, Seat, Signal } from "@/components/aria/parts";
import { when } from "@/lib/format";
import { useNow, useStore } from "@/lib/store";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/agent")({
  head: () => ({
    meta: [
      { title: "Агент — ARIA" },
      { name: "description", content: "Состояние Aria: подключения, инструменты и история действий." },
      { property: "og:title", content: "Агент — ARIA" },
      { property: "og:description", content: "Состояние Aria: подключения, инструменты и история действий." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Agent,
});

const links: { name: string; detail: string; icon: LucideIcon; value: string }[] = [
  { name: "Telegram", detail: "Канал общения", icon: Send, value: "на связи" },
  { name: "AI Tunnel", detail: "Шлюз к модели", icon: Zap, value: "182 мс" },
  { name: "Qwen", detail: "Языковая модель", icon: BrainCircuit, value: "готова" },
  { name: "База данных", detail: "Заметки, план, финансы", icon: Database, value: "24 мс" },
];

const tools: { name: string; icon: LucideIcon; calls: number }[] = [
  { name: "Напоминания", icon: Bell, calls: 4 },
  { name: "Финансы", icon: CreditCard, calls: 3 },
  { name: "Календарь", icon: CalendarDays, calls: 2 },
  { name: "Заметки", icon: StickyNote, calls: 1 },
];

function Agent() {
  const now = useNow();
  const { actions: history, pending } = useStore();
  const stats = [
    { label: "Действий за сутки", value: history.filter((a) => now.getTime() - a.at.getTime() < 86400000).length },
    { label: "Ждут решения", value: pending.length },
    { label: "Сбоев", value: history.filter((a) => a.failed).length },
  ];
  const most = Math.max(...tools.map((t) => t.calls));

  return (
    <div className="grid gap-4 lg:grid-cols-12">
      <Panel className="p-6 md:p-8 lg:col-span-12">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <h1 className="text-6xl font-bold tracking-[0.2em] md:text-8xl">ARIA</h1>
            <p className="mt-3 flex items-center gap-2.5 text-sm font-medium">
              <Lamp /> На связи 6 дней без перерыва
            </p>
          </div>
          <dl className="flex gap-8">
            {stats.map((s) => (
              <div key={s.label}>
                <dd className="text-3xl font-semibold">
                  <Num value={s.value} format={String} />
                </dd>
                <dt className="text-xs text-muted-foreground">{s.label}</dt>
              </div>
            ))}
          </dl>
        </div>
        <div className="mt-8">
          <Signal bars={110} height={120} />
        </div>
      </Panel>

      <Panel title="Подключения" className="lg:col-span-4" delay={1}>
        <ul className="divide-y divide-border">
          {links.map((l) => (
            <li key={l.name} className="flex min-h-14 items-center gap-3">
              <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-secondary">
                <l.icon className="size-[18px]" strokeWidth={1.75} aria-hidden />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm">{l.name}</span>
                <span className="block truncate text-xs text-muted-foreground">{l.detail}</span>
              </span>
              <span className="text-sm text-muted-foreground tabular-nums">{l.value}</span>
              <Lamp />
            </li>
          ))}
        </ul>
      </Panel>

      <Panel title="Инструменты" className="lg:col-span-3" delay={2} trailing={<span className="text-xs text-muted-foreground">вызовов сегодня</span>}>
        <ul className="grid gap-4 pt-1">
          {tools.map((t, i) => (
            <li key={t.name}>
              <div className="mb-1.5 flex items-center gap-2 text-sm">
                <t.icon className="size-4 text-muted-foreground" strokeWidth={1.75} aria-hidden />
                <span className="flex-1">{t.name}</span>
                <span className="font-semibold tabular-nums">{t.calls}</span>
              </div>
              <div className="h-1.5 overflow-hidden rounded-full bg-secondary">
                <div className={cn("h-full rounded-full", i === 0 ? "bg-primary" : "bg-muted-foreground/60")} style={{ width: `${(t.calls / most) * 100}%` }} />
              </div>
            </li>
          ))}
        </ul>
      </Panel>

      <Panel title="История" className="lg:col-span-5" delay={3}>
        <ul className="divide-y divide-border">
          {history.map((a) => (
            <li key={a.id} className="flex min-h-14 items-center gap-3">
              <Seat icon={a.icon} {...(a.failed ? { tone: "alert" as const } : {})} />
              <span className={cn("min-w-0 flex-1 text-sm", a.failed && "text-destructive")}>{a.text}</span>
              <span className="shrink-0 text-xs text-muted-foreground tabular-nums">{when(a.at, now)}</span>
            </li>
          ))}
        </ul>
      </Panel>
    </div>
  );
}
