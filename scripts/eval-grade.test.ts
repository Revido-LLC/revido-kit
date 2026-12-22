import { readdirSync, readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { gradeSource, passed, scorecard, taskRules, type TaskResult } from "../evals/kit/grade";
import manifest from "../src/generated/manifest.json" with { type: "json" };

const tasks = resolve(__dirname, "../evals/kit/tasks");

describe("agent eval grading", () => {
  it("reads the checks a task declares", () => {
    expect(taskRules("# T\n\n## Checks\n\n- requires `<Page\\b`\n- forbids `new Date\\(`\n")).toEqual([
      { kind: "requires", pattern: "<Page\\b" }, { kind: "forbids", pattern: "new Date\\(" },
    ]);
    expect(taskRules("# T\n\n- requires `x`\n")).toEqual([]);
  });

  it("passes Kit code and fails raw controls, palette colours and suppressions", () => {
    const failed = (source: string) => gradeSource(source, []).filter(({ ok }) => !ok).map(({ detail }) => detail);
    const kit = 'import { Button } from "@revido/kit";\n';
    expect(failed(`${kit}<Button className="text-foreground">Save</Button>`)).toEqual([]);
    expect(failed(`${kit}<button >Save</button>`)).toEqual(["<button "]);
    expect(failed(`${kit}<Button className="bg-red-500" />`)).toEqual(["bg-red-500"]);
    expect(failed(`${kit}// eslint-disable-next-line`)).toEqual(["eslint-disable"]);
    expect(failed("export {}")).toHaveLength(1);
  });

  it("only asks for components the Kit has", () => {
    const names = new Set(manifest.components.map(({ name }) => name));
    for (const file of readdirSync(tasks)) {
      const rules = taskRules(readFileSync(resolve(tasks, file), "utf8"));
      expect(rules.some(({ kind }) => kind === "requires"), file).toBe(true);
      for (const { pattern } of rules.filter(({ kind }) => kind === "requires")) {
        const wanted = /^<\(?([A-Z][A-Za-z|]+)\)?\\b$/.exec(pattern)?.[1];
        for (const name of wanted?.split("|") ?? []) expect(names.has(name), `${file}: ${name}`).toBe(true);
      }
    }
  });

  it("counts a task as passed only when every check is", () => {
    const results: TaskResult[] = [
      { task: "a", agent: "claude", seconds: 61, checks: [{ name: "types", ok: true }] },
      { task: "b", agent: "claude", seconds: 5, checks: [{ name: "types", ok: false, detail: "a | b" }] },
      { task: "c", agent: "claude", seconds: 5, checks: [] },
    ];
    expect(results.map(passed)).toEqual([true, false, false]);
    expect(scorecard(results, { date: "2026-01-01", kitVersion: "1.0.0", agent: "claude" })).toMatch(/\*\*1 of 3 tasks[\s\S]*types: a \\\| b/);
  });
});
