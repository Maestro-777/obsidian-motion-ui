import { createContext, useContext, useMemo, useState, type FormEvent, type ReactNode } from "react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { dayStart, money, when } from "@/lib/format";
import { actions, useStore, type Note } from "@/lib/store";
import { cn } from "@/lib/utils";

import { Segmented } from "./parts";

type Kind = "reminder" | "expense" | "note";
type Request = { kind: Kind; note?: Note };

const Create = createContext<(kind?: Kind, note?: Note) => void>(() => {});

/** Opens the one place things are made: `open()`, `open("expense")`, or `open("note", note)` to edit. */
export const useCreate = () => useContext(Create);

export function CreateProvider({ children }: { children: ReactNode }) {
  const [request, setRequest] = useState<Request | null>(null);
  const open = useMemo(
    () => (kind: Kind = "reminder", note?: Note) => setRequest(note ? { kind, note } : { kind }),
    [],
  );
  return (
    <Create.Provider value={open}>
      {children}
      <Dialog open={request !== null} onOpenChange={(o) => (o ? undefined : setRequest(null))}>
        <DialogContent className="panel gap-4 sm:max-w-md">
          {request ? <Form key={request.note?.id ?? "new"} request={request} onDone={() => setRequest(null)} /> : null}
        </DialogContent>
      </Dialog>
    </Create.Provider>
  );
}

function slots(): { label: string; at: Date }[] {
  const now = new Date();
  const evening = dayStart(now);
  evening.setHours(19);
  const morning = dayStart(now);
  morning.setDate(morning.getDate() + 1);
  morning.setHours(9);
  const list = [{ label: "Через час", at: new Date(now.getTime() + 3600000) }];
  if (evening.getTime() - now.getTime() > 3600000) list.push({ label: "Вечером", at: evening });
  list.push({ label: "Завтра утром", at: morning });
  return list;
}

function Form({ request, onDone }: { request: Request; onDone: () => void }) {
  const { accounts } = useStore();
  const editing = request.note;
  const [kind, setKind] = useState<Kind>(request.kind);
  const [title, setTitle] = useState(editing?.title ?? "");
  const [body, setBody] = useState(editing?.body ?? "");
  const [amount, setAmount] = useState("");
  const [times] = useState(slots);
  const [slot, setSlot] = useState(0);
  const [account, setAccount] = useState(accounts[0]?.id ?? "");

  // Typed the way people type money: spaces, a comma or a dot; stored as whole rubles.
  const sum = Math.round(Number(amount.replace(/\s/g, "").replace(",", ".")));
  const ready = title.trim().length > 0 && (kind !== "expense" || (Number.isFinite(sum) && sum > 0));

  const save = (e: FormEvent) => {
    e.preventDefault();
    if (!ready) return;
    const name = title.trim();
    if (kind === "note") {
      actions.saveNote(editing?.id, name, body.trim());
      toast.success(editing ? "Заметка обновлена" : "Заметка сохранена");
    } else if (kind === "reminder") {
      const at = times[slot]?.at ?? new Date();
      actions.addReminder(name, at);
      toast.success(`Напомню ${when(at, new Date())}`);
    } else {
      actions.addExpense(name, sum, account);
      toast.success(`Расход ${money(sum)} записан`);
    }
    onDone();
  };

  return (
    <form onSubmit={save} className="grid gap-4">
      <DialogHeader>
        <DialogTitle>{editing ? "Заметка" : "Создать"}</DialogTitle>
        <DialogDescription className="sr-only">Напоминание, расход или заметка</DialogDescription>
      </DialogHeader>

      {editing ? null : (
        <Segmented
          options={[
            { label: "Напомнить", value: "reminder" },
            { label: "Расход", value: "expense" },
            { label: "Заметка", value: "note" },
          ]}
          value={kind}
          onChange={setKind}
        />
      )}

      <Input
        autoFocus
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        aria-label="Название"
        placeholder={kind === "reminder" ? "О чём напомнить" : kind === "expense" ? "На что потратили" : "Заголовок"}
        className="h-11"
      />

      {kind === "note" ? (
        <Textarea value={body} onChange={(e) => setBody(e.target.value)} aria-label="Текст заметки" placeholder="Текст" rows={6} />
      ) : null}

      {kind === "expense" ? (
        <Input
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          inputMode="decimal"
          aria-label="Сумма в рублях"
          placeholder="Сумма, ₽"
          className="h-12 text-lg font-semibold tabular-nums md:text-lg"
        />
      ) : null}

      {kind === "reminder" ? (
        <Chips options={times.map((t, i) => ({ label: t.label, value: String(i) }))} value={String(slot)} onChange={(v) => setSlot(Number(v))} />
      ) : null}
      {kind === "expense" ? (
        <Chips options={accounts.slice(0, 3).map((a) => ({ label: a.name, value: a.id }))} value={account} onChange={setAccount} />
      ) : null}

      <Button type="submit" disabled={!ready} className="h-11 font-semibold">
        Сохранить
      </Button>
    </form>
  );
}

function Chips({ options, value, onChange }: { options: { label: string; value: string }[]; value: string; onChange: (v: string) => void }) {
  return (
    <div className="flex flex-wrap gap-2">
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          aria-pressed={o.value === value}
          onClick={() => onChange(o.value)}
          className={cn(
            "h-9 cursor-pointer rounded-full px-4 text-sm font-medium outline-hidden transition-all focus-visible:ring-2 focus-visible:ring-ring active:scale-95",
            o.value === value ? "bg-primary text-primary-foreground" : "bg-secondary text-foreground hover:bg-accent",
          )}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}
