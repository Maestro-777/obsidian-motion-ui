import { createFileRoute } from "@tanstack/react-router";
import { Archive, ArchiveRestore, Plus, Search } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { useCreate } from "@/components/aria/create";
import { PageTitle, Segmented } from "@/components/aria/parts";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { when } from "@/lib/format";
import { actions, useNow, useStore, type Note } from "@/lib/store";

export const Route = createFileRoute("/notes")({
  head: () => ({
    meta: [
      { title: "Заметки — ARIA" },
      { name: "description", content: "Заметки, которые сохранила Aria: поиск, правка и архив." },
      { property: "og:title", content: "Заметки — ARIA" },
      { property: "og:description", content: "Заметки, которые сохранила Aria: поиск, правка и архив." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Notes,
});

type Box = "active" | "archive";

function Notes() {
  const now = useNow();
  const create = useCreate();
  const { notes } = useStore();
  const [box, setBox] = useState<Box>("active");
  const [query, setQuery] = useState("");

  const q = query.trim().toLowerCase();
  const shown = notes
    .filter((n) => n.archived === (box === "archive"))
    .filter((n) => !q || n.title.toLowerCase().includes(q) || n.body.toLowerCase().includes(q));

  const move = (note: Note) => {
    const to = !note.archived;
    actions.archiveNote(note.id, to);
    toast(to ? "Заметка в архиве" : "Заметка возвращена", {
      action: { label: "Отменить", onClick: () => actions.archiveNote(note.id, !to) },
    });
  };

  return (
    <>
      <PageTitle title="Заметки">
        <Button variant="secondary" className="h-10 font-semibold" onClick={() => create("note")}>
          <Plus aria-hidden /> Заметка
        </Button>
      </PageTitle>

      <div className="mb-4 flex flex-wrap gap-3">
        <div className="relative min-w-56 flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
          <Input value={query} onChange={(e) => setQuery(e.target.value)} aria-label="Поиск по заметкам" placeholder="Поиск" className="h-10 rounded-xl border-transparent bg-secondary pl-10" />
        </div>
        <Segmented
          className="w-64"
          options={[
            { label: "Активные", value: "active" },
            { label: "Архив", value: "archive" },
          ]}
          value={box}
          onChange={setBox}
        />
      </div>

      {shown.length === 0 ? (
        <p className="py-16 text-center text-sm text-muted-foreground">{q ? "Ничего не найдено" : box === "archive" ? "Архив пуст" : "Заметок пока нет"}</p>
      ) : (
        <ul key={box} className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {shown.map((n, i) => (
            <li key={n.id} className="panel aria-rise group relative flex min-h-44 flex-col transition-all hover:-translate-y-0.5 hover:bg-secondary" style={{ animationDelay: `${i * 50}ms` }}>
              <button
                type="button"
                onClick={() => create("note", n)}
                className="flex flex-1 cursor-pointer flex-col rounded-[inherit] p-5 text-left outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
              >
                <span className="block truncate pr-10 text-base font-semibold">{n.title}</span>
                <span className="mt-2 line-clamp-4 text-sm text-muted-foreground">{n.body}</span>
                <span className="mt-auto pt-4 text-xs text-muted-foreground tabular-nums">{when(n.updated, now)}</span>
              </button>
              <button
                type="button"
                aria-label={n.archived ? "Вернуть из архива" : "В архив"}
                onClick={() => move(n)}
                className="absolute right-3 top-3 flex size-9 cursor-pointer items-center justify-center rounded-full text-muted-foreground outline-hidden transition-all hover:bg-accent hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring active:scale-90"
              >
                {n.archived ? <ArchiveRestore className="size-4" aria-hidden /> : <Archive className="size-4" aria-hidden />}
              </button>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
