/**
 * `revido find <words>` and `revido docs <Component>`: read the documentation of the
 * installed Kit version, offline. Agents use these instead of guessing an API.
 */
import { existsSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import type { CliIO } from "../io";

interface SearchEntry {
  slug: string;
  title: string;
  description: string;
  category: string;
  section: string;
  content: string;
}

/** The generated docs beside this CLI: `dist/generated` when installed, `src/generated` in the repository. */
export function generatedDir(): string {
  return join(dirname(fileURLToPath(import.meta.url)), "..", "..", "generated");
}

const words = (text: string) => text.replace(/([a-z])([A-Z])/g, "$1 $2").toLowerCase().match(/[a-z0-9]+/g) ?? [];

/** Best matches first: a hit in the name counts most, then the description, then the page text. */
export function findComponents(entries: readonly SearchEntry[], query: string, limit = 10): SearchEntry[] {
  const terms = [...new Set(words(query))];
  if (!terms.length) return [];
  const compact = terms.join("");
  return entries
    .map((entry) => {
      const title = words(entry.title), description = words(entry.description), content = new Set(words(entry.content));
      let score = title.join("") === compact ? 100 : 0;
      let matched = 0;
      for (const term of terms) {
        const near = (list: string[]) => list.some((word) => word === term || (term.length > 3 && word.startsWith(term)) || (word.length > 3 && term.startsWith(word)));
        const points = near(title) ? 10 : near(description) ? 4 : content.has(term) ? 1 : 0;
        if (points) matched += 1;
        score += points;
      }
      return { entry, score: score * (matched / terms.length) };
    })
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score || a.entry.title.localeCompare(b.entry.title))
    .slice(0, limit)
    .map(({ entry }) => entry);
}

const readEntries = (dir: string) => JSON.parse(readFileSync(join(dir, "search-index.json"), "utf8")) as SearchEntry[];

export function printMatches(query: string, io: CliIO, dir = generatedDir()): void {
  const matches = findComponents(readEntries(dir), query);
  if (!matches.length) throw new Error(`Nothing matches "${query}". Try a broader word, or read the component list: revido docs`);
  for (const { title, description } of matches) io.out(`${title}\n  ${description.replace(/\s+/g, " ")}`);
  io.out(`\nRead one with: revido docs ${matches[0]!.title}`);
}

export function printDocs(name: string | undefined, io: CliIO, dir = generatedDir()): void {
  if (!name) return io.out(readFileSync(join(dir, "llms.txt"), "utf8").trimEnd());
  const entries = readEntries(dir);
  const wanted = words(name).join("");
  const entry = entries.find(({ slug, title }) => words(title).join("") === wanted || words(slug).join("") === wanted);
  const path = entry && join(dir, "docs", `${entry.slug}.md`);
  if (!path || !existsSync(path)) {
    const near = findComponents(entries, name, 3).map(({ title }) => title);
    throw new Error(`No page for "${name}".${near.length ? ` Did you mean ${near.join(", ")}?` : ""}`);
  }
  io.out(readFileSync(path, "utf8").trimEnd());
}
