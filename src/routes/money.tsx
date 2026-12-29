import { createFileRoute } from "@tanstack/react-router";
import { Plus } from "lucide-react";
import { useState } from "react";

import { useCreate } from "@/components/aria/create";
import { Bars, Icon, Num, PageTitle, Panel, Seat, Segmented } from "@/components/aria/parts";
import { Button } from "@/components/ui/button";
import { dayStart, money, shortDate, time, weekday } from "@/lib/format";
import { useNow, useStore, type IconName } from "@/lib/store";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/money")({
  head: () => ({
    meta: [
      { title: "Финансы — ARIA" },
      { name: "description", content: "Балансы счетов, расходы по дням и неделям, последние операции." },
      { property: "og:title", content: "Финансы — ARIA" },
      { property: "og:description", content: "Балансы счетов, расходы по дням и неделям, последние операции." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Money,
});

type Period = "week" | "month";

function Money() {
  const now = useNow();
  const create = useCreate();
  const { accounts, ops } = useStore();
  const [account, setAccount] = useState("all");
  const [period, setPeriod] = useState<Period>("week");
  const [picked, setPicked] = useState<string | undefined>();

  const all = accounts.reduce((s, a) => s + a.balance, 0);
  const mine = account === "all" ? ops : ops.filter((o) => o.accountId === account);
  const total = account === "all" ? all : (accounts.find((a) => a.id === account)?.balance ?? 0);
  const cards: { id: string; name: string; icon: IconName; balance: number }[] = [{ id: "all", name: "Все счета", icon: "grid", balance: all }, ...accounts];

  const today = dayStart(now);
  const count = period === "week" ? 7 : 4;
  const size = period === "week" ? 1 : 7;
  const spans = Array.from({ length: count }, (_, i) => {
    const from = new Date(today);
    from.setDate(from.getDate() - (count - i) * size + 1);
    const to = new Date(from);
    to.setDate(to.getDate() + size);
    const inside = mine.filter((o) => o.at >= from && o.at < to);
    return {
      key: `${period}${i}`,
      label: period === "week" ? weekday(from) : shortDate(from),
      value: inside.filter((o) => o.amount < 0).reduce((s, o) => s - o.amount, 0),
      income: inside.filter((o) => o.amount > 0).reduce((s, o) => s + o.amount, 0),
    };
  });
  const spent = spans.reduce((s, x) => s + x.value, 0);
  const earned = spans.reduce((s, x) => s + x.income, 0);
  const lit = spans.find((s) => s.key === picked) ?? spans[spans.length - 1];

  const byCategory = new Map<string, number>();
  for (const o of mine) if (o.amount < 0 && now.getTime() - o.at.getTime() < count * size * 86400000) byCategory.set(o.category, (byCategory.get(o.category) ?? 0) - o.amount);
  const categories = [...byCategory].sort((a, b) => b[1] - a[1]).slice(0, 5);
  const top = categories[0]?.[1] ?? 1;

  return (
    <>
      <PageTitle title="Финансы">
        <Button variant="secondary" className="h-10 font-semibold" onClick={() => create("expense")}>
          <Plus aria-hidden /> Расход
        </Button>
      </PageTitle>

      <div className="aria-rise mb-6">
        <p className="text-sm text-muted-foreground">{cards.find((c) => c.id === account)?.name}</p>
        <p className="text-5xl font-semibold tracking-tight md:text-6xl">
          <Num value={total} format={(v) => money(v)} />
        </p>
      </div>

      <div role="tablist" aria-label="Счёт" className="mb-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {cards.map((a, i) => {
          const on = a.id === account;
          return (
            <button
              key={a.id}
              type="button"
              role="tab"
              aria-selected={on}
              onClick={() => setAccount(a.id)}
              style={{ animationDelay: `${i * 50}ms` }}
              className={cn(
                "panel aria-rise cursor-pointer p-4 text-left outline-hidden transition-all hover:-translate-y-0.5 hover:bg-secondary focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.98]",
                on && "border-primary glow",
              )}
            >
              <Icon name={a.icon} className={on ? "text-primary" : "text-muted-foreground"} />
              <span className="mt-4 block truncate text-xs text-muted-foreground">{a.name}</span>
              <span className="block truncate text-base font-semibold tabular-nums">{money(a.balance)}</span>
            </button>
          );
        })}
      </div>

      <div className="grid gap-4 lg:grid-cols-12">
        <Panel className="lg:col-span-7" delay={2}>
          <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="text-xs text-muted-foreground">Расходы · {lit?.label}</p>
              <p className="text-3xl font-semibold tracking-tight">
                <Num value={lit?.value ?? 0} format={(v) => money(v)} />
              </p>
            </div>
            <Segmented
              className="w-56"
              options={[
                { label: "Неделя", value: "week" },
                { label: "Месяц", value: "month" },
              ]}
              value={period}
              onChange={(p) => {
                setPeriod(p);
                setPicked(undefined);
              }}
            />
          </div>
          <Bars key={period} data={spans} selected={lit?.key} onSelect={setPicked} height={200} />
          <dl className="mt-5 flex gap-8 border-t border-border pt-4 text-sm tabular-nums">
            <div>
              <dt className="text-xs text-muted-foreground">Потрачено</dt>
              <dd className="font-semibold">{money(-spent)}</dd>
            </div>
            <div>
              <dt className="text-xs text-muted-foreground">Получено</dt>
              <dd className="font-semibold text-primary">{money(earned, true)}</dd>
            </div>
          </dl>
        </Panel>

        <Panel title="Куда уходит" className="lg:col-span-5" delay={3}>
          {categories.length === 0 ? (
            <p className="py-8 text-sm text-muted-foreground">За этот период трат нет</p>
          ) : (
            <ul className="grid gap-4 pt-1">
              {categories.map(([name, value], i) => (
                <li key={name}>
                  <div className="mb-1.5 flex justify-between text-sm">
                    <span>{name}</span>
                    <span className="tabular-nums text-muted-foreground">{money(value)}</span>
                  </div>
                  <div className="h-1.5 overflow-hidden rounded-full bg-secondary">
                    <div
                      className={cn("h-full origin-left rounded-full transition-[width] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]", i === 0 ? "bg-primary" : "bg-muted-foreground/60")}
                      style={{ width: `${(value / top) * 100}%` }}
                    />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Panel>

        <Panel title="Операции" className="lg:col-span-12" delay={4}>
          {mine.length === 0 ? (
            <p className="py-8 text-sm text-muted-foreground">По этому счёту пока нет операций</p>
          ) : (
            <ul className="-mx-2 divide-y divide-border">
              {mine.slice(0, 24).map((o) => (
                <li key={o.id} className="grid min-h-14 grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 rounded-lg px-2 transition-colors hover:bg-secondary md:grid-cols-[auto_minmax(0,2fr)_minmax(0,1fr)_minmax(0,1fr)_7rem_8rem]">
                  <Seat icon={o.icon} {...(o.amount > 0 ? { tone: "accent" as const } : {})} />
                  <span className="truncate text-sm">{o.title}</span>
                  <span className="hidden truncate text-sm text-muted-foreground md:block">{o.category}</span>
                  <span className="hidden truncate text-sm text-muted-foreground md:block">{accounts.find((a) => a.id === o.accountId)?.name}</span>
                  <span className="hidden text-sm text-muted-foreground tabular-nums md:block">
                    {dayStart(o.at).getTime() === today.getTime() ? time(o.at) : shortDate(o.at)}
                  </span>
                  <span className={cn("text-right text-sm font-semibold tabular-nums", o.amount > 0 && "text-primary")}>{money(o.amount, true)}</span>
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </div>
    </>
  );
}
