import { Link } from "@tanstack/react-router";
import { Activity, CalendarDays, LayoutGrid, Plus, StickyNote, Wallet, type LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

import { Button } from "@/components/ui/button";
import { useStore } from "@/lib/store";

import { useCreate } from "./create";
import { Lamp } from "./parts";

const places: { to: "/" | "/money" | "/plan" | "/notes" | "/agent"; label: string; icon: LucideIcon }[] = [
  { to: "/", label: "Сегодня", icon: LayoutGrid },
  { to: "/money", label: "Финансы", icon: Wallet },
  { to: "/plan", label: "План", icon: CalendarDays },
  { to: "/notes", label: "Заметки", icon: StickyNote },
  { to: "/agent", label: "Агент", icon: Activity },
];

export function Shell({ children }: { children: ReactNode }) {
  const create = useCreate();
  const { pending } = useStore();
  return (
    <div className="flex min-h-screen bg-background">
      <aside className="sticky top-0 hidden h-screen w-56 shrink-0 flex-col border-r border-sidebar-border bg-sidebar p-4 md:flex">
        <Link to="/agent" className="mb-8 flex items-center gap-2.5 rounded-lg px-2 py-1 outline-hidden focus-visible:ring-2 focus-visible:ring-ring">
          <span className="text-xl font-bold tracking-[0.3em]">ARIA</span>
          <Lamp />
        </Link>
        <nav className="grid gap-1">
          {places.map((p) => (
            <Link
              key={p.to}
              to={p.to}
              activeOptions={{ exact: true }}
              className="group flex h-10 items-center gap-3 rounded-xl px-3 text-sm font-medium text-muted-foreground outline-hidden transition-colors hover:bg-sidebar-accent hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring data-[status=active]:bg-sidebar-accent data-[status=active]:text-foreground"
            >
              <p.icon className="size-[18px] transition-colors group-data-[status=active]:text-primary" strokeWidth={1.75} aria-hidden />
              <span className="flex-1">{p.label}</span>
              {p.to === "/" && pending.length > 0 ? (
                <span className="flex size-5 items-center justify-center rounded-full bg-primary text-xs font-semibold text-primary-foreground">
                  {pending.length}
                </span>
              ) : null}
            </Link>
          ))}
        </nav>
        <div className="mt-auto grid gap-3">
          <Button onClick={() => create()} className="h-11 font-semibold transition-transform active:scale-[0.97]">
            <Plus aria-hidden /> Создать
          </Button>
          <p className="px-1 text-xs text-muted-foreground">Показаны примеры данных</p>
        </div>
      </aside>

      <main className="min-w-0 flex-1 px-4 pb-28 pt-6 md:px-8 md:pb-10 md:pt-8">
        <div className="mx-auto w-full max-w-[1240px]">{children}</div>
      </main>

      <nav className="fixed inset-x-3 bottom-3 z-40 flex items-center gap-1 rounded-full border border-border bg-popover/90 p-1 backdrop-blur-xl md:hidden">
        {places.map((p) => (
          <Link
            key={p.to}
            to={p.to}
            activeOptions={{ exact: true }}
            aria-label={p.label}
            className="flex h-11 flex-1 items-center justify-center rounded-full text-muted-foreground data-[status=active]:bg-accent data-[status=active]:text-primary"
          >
            <p.icon className="size-5" strokeWidth={1.75} aria-hidden />
          </Link>
        ))}
        <Button size="icon" aria-label="Создать" onClick={() => create()} className="size-11 shrink-0 rounded-full">
          <Plus aria-hidden />
        </Button>
      </nav>
    </div>
  );
}

/** What the page holds while the browser takes over: the layout, with nothing in it yet. */
export function ShellSkeleton() {
  return (
    <div className="flex min-h-screen bg-background">
      <div className="hidden w-56 shrink-0 border-r border-sidebar-border bg-sidebar md:block" />
      <div className="flex-1 p-8">
        <div className="mx-auto grid max-w-[1240px] gap-4">
          <div className="h-10 w-48 animate-pulse rounded-xl bg-secondary" />
          <div className="h-56 animate-pulse rounded-3xl bg-card" />
          <div className="grid gap-4 lg:grid-cols-3">
            <div className="h-72 animate-pulse rounded-3xl bg-card" />
            <div className="h-72 animate-pulse rounded-3xl bg-card" />
            <div className="h-72 animate-pulse rounded-3xl bg-card" />
          </div>
        </div>
      </div>
    </div>
  );
}
