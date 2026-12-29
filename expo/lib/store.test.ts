import { expect, test } from "bun:test";

import { __peek, actions } from "./store";

test("a confirmed transfer moves the whole amount and keeps the total", () => {
  const before = __peek();
  const total = before.accounts.reduce((s, a) => s + a.balance, 0);
  const from = before.accounts.find((a) => a.id === "main")!.balance;
  const to = before.accounts.find((a) => a.id === "save")!.balance;
  actions.confirm("p1");
  const after = __peek();
  expect(after.accounts.find((a) => a.id === "main")!.balance).toBe(from - 15000);
  expect(after.accounts.find((a) => a.id === "save")!.balance).toBe(to + 15000);
  expect(after.accounts.reduce((s, a) => s + a.balance, 0)).toBe(total);
  expect(after.pending).toHaveLength(0);
});
