import { expect, test } from "vitest";

import { __peek, actions } from "@/lib/store";

test("a confirmed transfer moves the whole amount and keeps the total", () => {
  const before = __peek();
  const total = before.accounts.reduce((s, a) => s + a.balance, 0);
  const balance = (id: string) => __peek().accounts.find((a) => a.id === id)?.balance ?? NaN;
  const from = balance("main");
  const to = balance("save");
  actions.confirm("p1");
  expect(balance("main")).toBe(from - 15000);
  expect(balance("save")).toBe(to + 15000);
  expect(__peek().accounts.reduce((s, a) => s + a.balance, 0)).toBe(total);
  expect(__peek().pending).toHaveLength(0);
});
