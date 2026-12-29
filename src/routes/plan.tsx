import { createFileRoute } from "@tanstack/react-router";
import { Plus } from "lucide-react";
import { useState } from "react";

import { useCreate } from "@/components/aria/create";
import { Check, PageTitle, Panel } from "@/components/aria/parts";
import { Button } from "@/components/ui/button";
import { dayStart, longDate, sameDay, time, weekday, when } from "@/lib/format";
import { actions, useNow, useStore } from "@/lib/store";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/plan")({
  head: () => ({
    meta: [
      { title: "План — ARIA" },
      { name: "description", content: "События недели и напоминания, которые ведёт Aria." },
      { property: "og:title", content: "План — ARIA" },
      { property: "og:description", content: "События недели и напоминания, которые ведёт Aria." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Plan,
});

function Plan() {
  const now = useNow();
  const create = useCreate();
  const { events, reminders } = useStore();
  const [offset, setOffset] = useState(0);

  const days = Array.from({ length: 7 }, (_, i) => {
    const d = dayStart(now);
    d.setDate(d.getDate() + i);
    return d;
  });
  const day = days[offset] ?? now;
  const dayEvents = events.filter((e) => sameDay(e.start, day)).sort((a, b) => a.start.getTime() - b.start.getTime());
  const list = [...reminders].sort((a, b) => a.at.getTime() - b.at.getTime());
  const open = list.filter((r) => !r.done).length;

  return (
    <>
      <PageTitle title="План" detail={longDate(day)}>
        <Button variant="secondary" className="h-10 font-semibold" onClick={() => create("reminder")}>
          <Plus aria-hidden /> Напоминание
        </Button>
      </PageTitle>

      <div className="grid gap-4 lg:grid-cols-12">
        <Panel className="lg:col-span-7">
          <div role="tablist" aria-label="День" className="grid grid-cols-7 gap-2">
            {days.map((d, i) => {
              const on = i === offset;
              const count = events.filter((e) => sameDay(e.start, d)).length + reminders.filter((r) => !r.done && sameDay(r.at, d)).length;
              return (
                <button
                  key={i}
                  type="button"
                  role="tab"
                  aria-selected={on}
                  aria-label={longDate(d)}
                  onClick={() => setOffset(i)}
                  className={cn(
                    "flex cursor-pointer flex-col items-center gap-1 rounded-2xl py-3 outline-hidden transition-all focus-visible:ring-2 focus-visible:ring-ring active:scale-95",
                    on ? "bg-primary text-primary-foreground glow" : "bg-secondary hover:bg-accent",
                  )}
                >
                  <span className={cn("text-xs", !on && "text-muted-foreground")}>{weekday(d)}</span>
                  <span className="text-xl font-semibold tabular-nums">{d.getDate()}</span>
                  <span className="flex h-1 gap-0.5">
                    {Array.from({ length: Math.min(3, count) }, (_, k) => (
                      <span key={k} className={cn("size-1 rounded-full", on ? "bg-primary-foreground" : "bg-muted-foreground")} />
                    ))}
                  </span>
                </button>
              );
            })}
          </div>

          <h2 className="mb-2 mt-8 text-sm font-semibold">События</h2>
          {dayEvents.length === 0 ? (
            <p className="py-6 text-sm text-muted-foreground">Свободный день</p>
          ) : (
            <ul key={offset} className="grid gap-2">
              {dayEvents.map((e, i) => {
                const live = e.start <= now && e.end > now;
                return (
                  <li key={e.id} className="aria-rise flex items-center gap-4 rounded-2xl bg-secondary p-4" style={{ animationDelay: `${i * 50}ms` }}>
                    <span className={cn("h-10 w-1 rounded-full", live ? "bg-primary" : "bg-muted-foreground/40")} />
                    <span className="w-24 shrink-0 tabular-nums">
                      <span className={cn("block text-sm font-semibold", live && "text-primary")}>{time(e.start)}</span>
                      <span className="block text-xs text-muted-foreground">до {time(e.end)}</span>
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm font-medium">{e.title}</span>
                      {e.place ? <span className="block truncate text-xs text-muted-foreground">{e.place}</span> : null}
                    </span>
                  </li>
                );
              })}
            </ul>
          )}
        </Panel>

        <Panel
          title="Напоминания"
          className="lg:col-span-5"
          delay={1}
          trailing={<span className="text-xs text-muted-foreground tabular-nums">{open > 0 ? `осталось ${open}` : "всё сделано"}</span>}
        >
          {list.length === 0 ? (
            <p className="py-6 text-sm text-muted-foreground">Напоминаний нет</p>
          ) : (
            <ul className="-mx-2 divide-y divide-border">
              {list.map((r) => (
                <li key={r.id}>
                  <button
                    type="button"
                    role="checkbox"
                    aria-checked={r.done}
                    aria-label={r.title}
                    onClick={() => actions.toggleReminder(r.id)}
                    className="group flex min-h-14 w-full cursor-pointer items-center gap-3 rounded-lg px-2 text-left outline-hidden transition-colors hover:bg-secondary focus-visible:ring-2 focus-visible:ring-ring"
                  >
                    <Check done={r.done} />
                    <span className="min-w-0 flex-1">
                      <span className={cn("block truncate text-sm", r.done && "text-muted-foreground line-through")}>{r.title}</span>
                      <span className={cn("block text-xs tabular-nums text-muted-foreground", !r.done && r.at < now && "text-destructive")}>{when(r.at, now)}</span>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </div>
    </>
  );
}
