import { createFileRoute, Link } from "@tanstack/react-router";
import { CalendarDays, ChevronRight } from "lucide-react";
import { toast } from "sonner";

import { Bars, Check, Lamp, Num, PageTitle, Panel, Seat, Signal } from "@/components/aria/parts";
import { Button } from "@/components/ui/button";
import { dayStart, longDate, money, sameDay, weekday, when } from "@/lib/format";
import { actions, useNow, useStore } from "@/lib/store";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Сегодня — ARIA" },
      { name: "description", content: "Состояние Aria, ближайшие дела и деньги на сегодня." },
      { property: "og:title", content: "Сегодня — ARIA" },
      { property: "og:description", content: "Состояние Aria, ближайшие дела и деньги на сегодня." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Today,
});

function Today() {
  const now = useNow();
  const store = useStore();

  const next = [
    ...store.events.filter((e) => e.end > now).map((e) => ({ id: e.id, at: e.start, title: e.title, detail: e.place, reminder: false, done: false })),
    ...store.reminders.filter((r) => !r.done || sameDay(r.at, now)).map((r) => ({ id: r.id, at: r.at, title: r.title, detail: undefined, reminder: true, done: r.done })),
  ]
    .filter((x) => x.done || x.at.getTime() > now.getTime() - 3600000)
    .sort((a, b) => a.at.getTime() - b.at.getTime())
    .slice(0, 6);
  const firstOpen = next.find((x) => !x.done)?.id;

  const total = store.accounts.reduce((s, a) => s + a.balance, 0);
  const week = Array.from({ length: 7 }, (_, i) => {
    const day = dayStart(now);
    day.setDate(day.getDate() - 6 + i);
    return { key: String(i), label: weekday(day), value: store.ops.filter((o) => o.amount < 0 && sameDay(o.at, day)).reduce((s, o) => s - o.amount, 0) };
  });
  const spentToday = week[6]?.value ?? 0;
  const spentWeek = week.reduce((s, d) => s + d.value, 0);
  const last = store.actions[0];
  const pending = store.pending[0];
  const stats = [
    { label: "Действий за сутки", value: store.actions.filter((a) => now.getTime() - a.at.getTime() < 86400000).length },
    { label: "Ждут решения", value: store.pending.length },
    { label: "Сбоев", value: store.actions.filter((a) => a.failed).length },
  ];

  return (
    <>
      <PageTitle title="Сегодня" detail={longDate(now)} />

      <div className="grid gap-4 lg:grid-cols-12">
        <Panel className="lg:col-span-8">
          <div className="mb-5 flex items-center gap-2.5">
            <Lamp />
            <span className="text-sm font-medium">Aria на связи</span>
            {last ? <span className="text-sm text-muted-foreground">· {when(last.at, now)}</span> : null}
            <Link to="/agent" className="ml-auto flex items-center gap-1 rounded-md text-sm text-muted-foreground outline-hidden transition-colors hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring">
              Агент <ChevronRight className="size-4" aria-hidden />
            </Link>
          </div>
          <Signal height={96} />
          <dl className="mt-6 grid grid-cols-3 gap-4">
            {stats.map((s) => (
              <div key={s.label}>
                <dd className="text-2xl font-semibold">
                  <Num value={s.value} format={String} />
                </dd>
                <dt className="text-xs text-muted-foreground">{s.label}</dt>
              </div>
            ))}
          </dl>
        </Panel>

        <Panel className={cn("flex flex-col lg:col-span-4", pending && "ring-1 ring-primary/40")} delay={1}>
          {pending ? (
            <>
              <p className="text-xs text-muted-foreground">Ждёт вашего решения</p>
              <p className="mt-2 text-2xl font-semibold tabular-nums">{pending.title}</p>
              <p className="text-sm text-muted-foreground">{pending.detail}</p>
              <div className="mt-auto grid grid-cols-2 gap-2 pt-6">
                <Button
                  variant="secondary"
                  className="h-11 font-semibold transition-transform active:scale-[0.97]"
                  onClick={() => {
                    actions.reject(pending.id);
                    toast("Перевод отклонён");
                  }}
                >
                  Отклонить
                </Button>
                <Button
                  className="glow h-11 font-semibold transition-transform active:scale-[0.97]"
                  onClick={() => {
                    actions.confirm(pending.id);
                    toast.success("Перевод выполнен");
                  }}
                >
                  Подтвердить
                </Button>
              </div>
            </>
          ) : (
            <div className="flex flex-1 flex-col items-start justify-center">
              <p className="text-2xl font-semibold">Всё решено</p>
              <p className="text-sm text-muted-foreground">Aria ничего не ждёт от вас</p>
            </div>
          )}
        </Panel>

        <Panel title="Дальше" className="lg:col-span-4" delay={2}>
          <ul className="-mx-2 divide-y divide-border">
            {next.map((item) => {
              const row = (
                <>
                  <span className={cn("w-28 shrink-0 text-sm font-medium tabular-nums", item.id === firstOpen ? "text-primary" : "text-muted-foreground")}>
                    {when(item.at, now)}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className={cn("block truncate text-sm", item.done && "text-muted-foreground line-through")}>{item.title}</span>
                    {item.detail ? <span className="block truncate text-xs text-muted-foreground">{item.detail}</span> : null}
                  </span>
                  {item.reminder ? <Check done={item.done} /> : <CalendarDays className="size-4 text-muted-foreground" aria-hidden />}
                </>
              );
              const cls = "group flex min-h-12 w-full items-center gap-3 rounded-lg px-2 text-left outline-hidden transition-colors hover:bg-secondary focus-visible:ring-2 focus-visible:ring-ring";
              return (
                <li key={item.id}>
                  {item.reminder ? (
                    <button type="button" role="checkbox" aria-checked={item.done} aria-label={item.title} onClick={() => actions.toggleReminder(item.id)} className={cn(cls, "cursor-pointer")}>
                      {row}
                    </button>
                  ) : (
                    <Link to="/plan" className={cls}>
                      {row}
                    </Link>
                  )}
                </li>
              );
            })}
          </ul>
        </Panel>

        <Panel title="Деньги" className="lg:col-span-4" delay={3} trailing={<Link to="/money" className="text-xs text-muted-foreground hover:text-foreground">Все счета</Link>}>
          <p className="text-4xl font-semibold tracking-tight">
            <Num value={total} format={(v) => money(v)} />
          </p>
          <p className="mt-1 text-xs text-muted-foreground tabular-nums">
            {spentToday > 0 ? `Сегодня ${money(-spentToday)}` : "Сегодня без трат"} · за неделю {money(-spentWeek)}
          </p>
          <div className="mt-6">
            <Bars data={week} selected="6" height={96} />
          </div>
        </Panel>

        <Panel title="Aria сделала" className="lg:col-span-4" delay={4} trailing={<Link to="/agent" className="text-xs text-muted-foreground hover:text-foreground">История</Link>}>
          <ul className="divide-y divide-border">
            {store.actions.slice(0, 5).map((a) => (
              <li key={a.id} className="flex min-h-14 items-center gap-3">
                <Seat icon={a.icon} {...(a.failed ? { tone: "alert" as const } : {})} />
                <span className={cn("min-w-0 flex-1 text-sm", a.failed && "text-destructive")}>{a.text}</span>
                <span className="shrink-0 text-xs text-muted-foreground tabular-nums">{when(a.at, now)}</span>
              </li>
            ))}
          </ul>
        </Panel>
      </div>
    </>
  );
}
