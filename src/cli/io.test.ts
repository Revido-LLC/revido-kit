import { spawnSync } from "node:child_process";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { createIO } from "./io";

vi.mock("node:child_process", () => ({ spawnSync: vi.fn(() => ({ status: 0 })) }));

const platform = Object.getOwnPropertyDescriptor(process, "platform")!;
const on = (value: string) => Object.defineProperty(process, "platform", { ...platform, value });
beforeEach(() => vi.mocked(spawnSync).mockClear());
afterEach(() => Object.defineProperty(process, "platform", platform));

it("passes one command and no arguments to the shell that Windows needs", () => {
  on("win32");
  // An args array beside `shell: true` is not escaped, and Node warns about it (DEP0190).
  expect(createIO().run("pnpm", ["add", "--save-exact", "@revido/kit@0.44.0"], "C:\\My app")).toBe(true);
  expect(vi.mocked(spawnSync).mock.calls).toEqual([["pnpm add --save-exact @revido/kit@0.44.0", { cwd: "C:\\My app", stdio: "inherit", shell: true }]]);
});

it("quotes what the shell would split, and runs nothing that it would read as more", () => {
  on("win32");
  createIO().run("npm", ["install", "C:\\My packages\\kit.tgz"], ".");
  expect(vi.mocked(spawnSync).mock.calls[0]![0]).toBe('npm install "C:\\My packages\\kit.tgz"');
  for (const text of ['a" & calc', "%PATH%", "a\nb", "!x!"]) expect(createIO().run("npm", ["install", text], ".")).toBe(false);
  expect(spawnSync).toHaveBeenCalledTimes(1);
});

it("needs no shell elsewhere", () => {
  on("linux");
  createIO().run("npm", ["install", "a b"], ".");
  expect(vi.mocked(spawnSync).mock.calls).toEqual([["npm", ["install", "a b"], { cwd: ".", stdio: "inherit" }]]);
});
