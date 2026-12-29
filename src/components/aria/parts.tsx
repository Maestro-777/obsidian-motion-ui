import {
  AlertTriangle, ArrowLeftRight, Banknote, Bell, Briefcase, CalendarDays, Car, Check as Tick, Coffee, CreditCard,
  Landmark, LayoutGrid, Leaf, Lock, Pill, ShoppingBag, ShoppingBasket, ShoppingCart, StickyNote, type LucideIcon,
} from "lucide-react";
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";

import type { IconName } from "@/lib/store";
import { cn } from "@/lib/utils";

const icons: Record<IconName, LucideIcon> = {
  bell: Bell, card: CreditCard, calendar: CalendarDays, note: StickyNote, alert: AlertTriangle, cash: Banknote,
  cart: ShoppingCart, car: Car, coffee: Coffee, bag: ShoppingBag, pills: Pill, basket: ShoppingBasket, leaf: Leaf,
  briefcase: Briefcase, bank: Landmark, lock: Lock, swap: ArrowLeftRight, grid: LayoutGrid,
};

export function Icon({ name, className }: { name: IconName; className?: string }) {
  const Glyph = icons[name];
  return <Glyph className={cn("size-[18px]", className)} strokeWidth={1.75} aria-hidden />;
}

/** The round seat a row's symbol sits in. */
export function Seat({ icon, tone }: { icon: IconName; tone?: "accent" | "alert" }) {
  return (
    <span
      className={cn(
        "flex size-9 shrink-0 items-center justify-center rounded-full bg-secondary text-foreground",
        tone === "accent" && "text-primary",
        tone === "alert" && "text-destructive",
      )}
    >
      <Icon name={icon} />
    </span>
  );
}

/** The status lamp: a lime dot with a ring that leaves it once a beat. */
export function Lamp({ className }: { className?: string }) {
  return (
    <span className={cn("relative inline-flex size-2 shrink-0", className)}>
      <span className="absolute inset-0 rounded-full bg-primary opacity-60 motion-safe:animate-ping" />
      <span className="relative size-2 rounded-full bg-primary" />
    </span>
  );
}

/** Aria's signal: a row of level meters that breathes while she is on line. */
export function Signal({ bars = 72, height = 80, active = true }: { bars?: number; height?: number; active?: boolean }) {
  return (
    <div
      role="img"
      aria-label={active ? "Сигнал Aria: на связи" : "Сигнал Aria: нет связи"}
      className="flex items-center gap-[3px]"
      style={{ height }}
    >
      {Array.from({ length: bars }, (_, i) => {
        const peak = 0.3 + 0.7 * Math.abs(Math.sin(i * 1.7) * Math.cos(i * 0.61 + 0.4));
        const edge = Math.sin((Math.PI * (i + 0.5)) / bars);
        const style = {
          "--hi": peak,
          "--lo": Math.max(0.1, peak * 0.3),
          opacity: 0.25 + 0.75 * edge,
          animationDuration: `${520 + ((i * 137) % 420)}ms`,
          animationDelay: `${-((i * 97) % 900)}ms`,
        } as CSSProperties;
        return (
          <span
            key={i}
            data-off={active ? undefined : ""}
            className={cn("aria-bar h-full min-w-px flex-1 rounded-full", active ? "bg-primary" : "bg-muted-foreground")}
            style={style}
          />
        );
      })}
    </div>
  );
}

/** A figure that counts to its value: from zero when it appears, from where it was when it changes. */
export function Num({ value, format, className }: { value: number; format: (n: number) => string; className?: string }) {
  const [shown, setShown] = useState(0);
  const at = useRef(0);
  useEffect(() => {
    const start = at.current;
    if (start === value) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      at.current = value;
      setShown(value);
      return;
    }
    const t0 = performance.now();
    let raf = 0;
    const step = (t: number) => {
      const k = Math.min(1, (t - t0) / 700);
      const v = start + (value - start) * (1 - Math.pow(1 - k, 4));
      at.current = v;
      setShown(v);
      if (k < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [value]);
  return (
    <span className={cn("tabular-nums", className)} aria-label={format(value)}>
      {format(Math.round(shown))}
    </span>
  );
}

export type BarDatum = { key: string; label: string; value: number };

/** Spending by day or week: the bars rise and settle; a click picks one. */
export function Bars({
  data, selected, onSelect, height = 160, labels = true,
}: {
  data: BarDatum[];
  selected?: string | undefined;
  onSelect?: (key: string) => void;
  height?: number;
  labels?: boolean;
}) {
  const [grown, setGrown] = useState(false);
  useEffect(() => {
    const id = requestAnimationFrame(() => setGrown(true));
    return () => cancelAnimationFrame(id);
  }, []);
  const max = Math.max(1, ...data.map((d) => d.value));
  return (
    <div className={cn("flex", labels ? "gap-2" : "gap-1")}>
      {data.map((d, i) => {
        const on = d.key === selected;
        const column = (
          <>
            <span className="flex items-end" style={{ height }}>
              <span
                className={cn(
                  "w-full rounded-md transition-[height,background-color] duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]",
                  on ? "bg-primary glow" : "bg-accent group-hover:bg-muted-foreground/40",
                )}
                style={{ height: grown ? `${Math.max(3, (d.value / max) * 100)}%` : "3%", transitionDelay: `${i * 35}ms` }}
              />
            </span>
            {labels ? (
              <span className={cn("mt-2 block text-center text-xs", on ? "font-semibold text-foreground" : "text-muted-foreground")}>
                {d.label}
              </span>
            ) : null}
          </>
        );
        return onSelect ? (
          <button
            key={d.key}
            type="button"
            aria-pressed={on}
            aria-label={`${d.label}: ${d.value} ₽`}
            onClick={() => onSelect(d.key)}
            className="group flex-1 cursor-pointer rounded-md outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
          >
            {column}
          </button>
        ) : (
          <span key={d.key} className="flex-1">
            {column}
          </span>
        );
      })}
    </div>
  );
}

/** A choice of two or three: the lit segment slides to the one picked. */
export function Segmented<V extends string>({
  options, value, onChange, className,
}: {
  options: { label: string; value: V }[];
  value: V;
  onChange: (v: V) => void;
  className?: string;
}) {
  const index = Math.max(0, options.findIndex((o) => o.value === value));
  return (
    <div role="tablist" className={cn("relative flex rounded-xl bg-secondary p-1", className)}>
      <span
        aria-hidden
        className="absolute inset-y-1 left-1 rounded-lg bg-accent shadow-sm ring-1 ring-foreground/10 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
        style={{ width: `calc((100% - 0.5rem) / ${options.length})`, transform: `translateX(${index * 100}%)` }}
      />
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          role="tab"
          aria-selected={o.value === value}
          onClick={() => onChange(o.value)}
          className={cn(
            "relative h-8 flex-1 cursor-pointer rounded-lg px-4 text-sm font-medium outline-hidden transition-colors focus-visible:ring-2 focus-visible:ring-ring",
            o.value === value ? "text-foreground" : "text-muted-foreground hover:text-foreground",
          )}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

/** A reminder's mark: the ring fills with the lamp's lime and the tick lands in it. */
export function Check({ done }: { done: boolean }) {
  return (
    <span
      className={cn(
        "flex size-5 shrink-0 items-center justify-center rounded-full border-[1.5px] transition-colors",
        done ? "border-primary bg-primary text-primary-foreground" : "border-muted-foreground group-hover:border-foreground",
      )}
    >
      {done ? <Tick className="aria-pop size-3.5" strokeWidth={3} aria-hidden /> : null}
    </span>
  );
}

export function Panel({ title, trailing, children, className, delay = 0 }: {
  title?: string; trailing?: ReactNode; children: ReactNode; className?: string; delay?: number;
}) {
  return (
    <section className={cn("panel aria-rise p-5", className)} style={{ animationDelay: `${delay * 60}ms` }}>
      {title ? (
        <header className="mb-3 flex h-6 items-center justify-between gap-3">
          <h2 className="text-sm font-semibold">{title}</h2>
          {trailing}
        </header>
      ) : null}
      {children}
    </section>
  );
}

export function PageTitle({ title, detail, children }: { title: string; detail?: string; children?: ReactNode }) {
  return (
    <header className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div className="min-w-0">
        {detail ? <p className="text-sm text-muted-foreground">{detail}</p> : null}
        <h1 className="text-3xl font-semibold tracking-tight">{title}</h1>
      </div>
      {children}
    </header>
  );
}
