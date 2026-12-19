import { existsSync, lstatSync, readFileSync, readdirSync, readlinkSync, statSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const KIT = resolve(dirname(fileURLToPath(import.meta.url)), "..");

/** Every place an agent discovers the Kit skills, and the relative target it must point at. */
const SKILL_LINKS: [link: string, target: string][] = [
  [".agents/skills/revido-kit", "../../skills/revido-kit"],
  [".claude/skills/revido-kit", "../../skills/revido-kit"],
  [".claude/skills/add-kit-component", "../../.agents/skills/add-kit-component"],
  [".claude/skills/add-agent-action", "../../.agents/skills/add-agent-action"],
  [".claude/skills/kit-review-pr", "../../.agents/skills/kit-review-pr"],
];

/** Source skill trees; the .claude tree only holds links, so it is not walked. */
const SKILL_ROOTS = ["skills", ".agents/skills"];

/** Top-level `key: value` fields of a `---` frontmatter block, enough for name/description. */
function frontmatter(path: string): Record<string, string> {
  const block = readFileSync(path, "utf8").match(/^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/)?.[1];
  if (!block) return {};
  const fields: Record<string, string> = {};
  for (const line of block.split(/\r?\n/)) {
    const field = line.match(/^([A-Za-z][\w-]*):\s*(.+)$/);
    if (field?.[1] && field[2]) fields[field[1]] = field[2].trim().replace(/^(["'])(.*)\1$/, "$2");
  }
  return fields;
}

/** SKILL.md files under a root, skipping symlinked directories so links are not walked twice. */
function skillFiles(dir: string): string[] {
  if (!existsSync(dir)) return [];
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) return skillFiles(path);
    return entry.name === "SKILL.md" ? [path] : [];
  });
}

describe("skills layout", () => {
  it("links every skill location to its canonical source", () => {
    for (const [link, target] of SKILL_LINKS) {
      const path = resolve(KIT, link);
      expect(lstatSync(path).isSymbolicLink(), link).toBe(true);
      expect(readlinkSync(path), link).toBe(target);
      expect(statSync(path).isDirectory(), link).toBe(true);
      expect(existsSync(join(path, "SKILL.md")), link).toBe(true);
    }
  });

  it("gives every SKILL.md frontmatter with a name and description", () => {
    const files = SKILL_ROOTS.flatMap((root) => skillFiles(resolve(KIT, root)));
    expect(files.length).toBeGreaterThanOrEqual(4);
    for (const file of files) {
      const fields = frontmatter(file);
      expect(fields.name, file).toMatch(/^[a-z][a-z0-9-]*$/);
      expect(fields.name, file).toBe(dirname(file).split("/").pop());
      expect(fields.description, file).toBeTruthy();
    }
  });

  it("keeps the consumer skill within its 150-line context budget", () => {
    const content = readFileSync(resolve(KIT, "skills/revido-kit/SKILL.md"), "utf8");
    expect(content.split("\n").length).toBeLessThanOrEqual(150);
  });

  it("resolves every relative reference link in the consumer skill", () => {
    const skillDir = resolve(KIT, "skills/revido-kit");
    const content = readFileSync(join(skillDir, "SKILL.md"), "utf8");
    const links = [...content.matchAll(/\[[^\]]*\]\(([^)\s]+)\)/g)]
      .map((match) => match[1]!)
      .filter((href) => !/^(?:[a-z]+:|#|\/)/i.test(href));
    expect(links).toEqual(expect.arrayContaining(["references/compose.md", "references/agent-actions.md", "references/theming.md"]));
    for (const href of links) expect(existsSync(resolve(skillDir, href)), href).toBe(true);
  });

  it("documents the repo for coding agents at the root", () => {
    const agents = resolve(KIT, "AGENTS.md");
    const claude = resolve(KIT, "CLAUDE.md");
    expect(existsSync(agents)).toBe(true);
    expect(existsSync(claude)).toBe(true);
    const agentsText = readFileSync(agents, "utf8");
    expect(agentsText).toMatch(/src\/generated/);
    expect(agentsText).toMatch(/never hand-edit/i);
    expect(agentsText).toContain(".ds-context.md");
    expect(readFileSync(claude, "utf8")).toContain("AGENTS.md");
  });
});
