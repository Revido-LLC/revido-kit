import { describe, expect, it } from "vitest";
import { exampleComponent, importSources, isValidTsx } from "./example-component";
import { readableJson } from "./readable-json";

const sources = new Map([["Button", "@revido/kit"], ["toast", "@revido/kit"], ["Editor", "@revido/kit/editor"], ["useState", "react"], ["Trash2", "lucide-react"]]);
const build = (code: string, own = { name: "Button", path: "@revido/kit" }) => exampleComponent(code, { header: "// Docs\n", own, sources });

describe("exampleComponent", () => {
  it("returns one element as it is and wraps siblings in a fragment", () => {
    expect(build("<Button>Save</Button>")).toBe('// Docs\nimport { Button } from "@revido/kit";\n\nexport function Example() {\n  return (\n    <Button>Save</Button>\n  );\n}\n');
    expect(build("<Button>A</Button>\n<Button>B</Button>")).toContain("  return (\n    <>\n      <Button>A</Button>\n      <Button>B</Button>\n    </>\n  );");
  });
  it("keeps statements in front of the return and imports what the code uses", () => {
    const file = build('const [open, setOpen] = useState(false);\n\n<Button onPress={() => setOpen(!open)}><Trash2 /> {label}</Button>');
    expect(file).toBe('"use client";\n\n// Docs\n// Supply your own: label\nimport { Button } from "@revido/kit";\nimport { Trash2 } from "lucide-react";\nimport { useState } from "react";\n\nexport function Example() {\n  const [open, setOpen] = useState(false);\n\n  return (\n    <Button onPress={() => setOpen(!open)}><Trash2 /> {label}</Button>\n  );\n}\n');
  });
  it("turns comments between elements into JSX comments", () => {
    const file = build("// first\n<Button>A</Button>\n\n// second\n<Button>B</Button>");
    expect(file).toContain("{/* first */}");
    expect(file).toContain("{/* second */}");
    expect(isValidTsx(file)).toBe(true);
  });
  it("keeps a complete module, with its directive first and its own imports", () => {
    const file = build('"use client";\nimport { useThing } from "thing";\n\nexport default function Page() {\n  return <Button onPress={useThing()}>A</Button>;\n}');
    expect(file).toBe('"use client";\n\n// Docs\nimport { Button } from "@revido/kit";\nimport { useThing } from "thing";\n\nexport default function Page() {\n  return <Button onPress={useThing()}>A</Button>;\n}\n');
  });
  it("keeps left-out props as a comment, also after a nested element", () => {
    const file = build('<Button … />\n<Button icon={<Trash2 />} … />\n<Button>…</Button>');
    expect(file).toContain("<Button /* … */ />");
    expect(file).toContain("icon={<Trash2 />} /* … */ />");
    expect(file).toContain("<Button>…</Button>");
    expect(isValidTsx(file)).toBe(true);
  });
  it("marks code with event handlers as client code", () => {
    expect(build("<Button onPress={save}>Save</Button>")).toMatch(/^"use client";\n/);
    expect(build("<Button>Save</Button>")).not.toContain("use client");
  });
  it("gives code without markup a function to call", () => {
    expect(build('toast("Saved");')).toContain('export function example() {\n  toast("Saved");\n}');
  });
  it("does not list property names, attributes or globals as missing", () => {
    expect(build("<Button title={record.name} onPress={() => window.open(String(1))} {...{ kind: 1 }} />")).toContain("// Supply your own: record\n");
  });
});

describe("importSources", () => {
  it("keeps package imports and gives relative ones their public entry", () => {
    const found = importSources('import { useState } from "react";\nimport { Button, Secret } from "../button";\nimport { X as Close } from "lucide-react";', (name) => name === "Button" ? "@revido/kit" : undefined);
    expect([...found]).toEqual([["useState", "react"], ["Button", "@revido/kit"]]);
  });
});

describe("readableJson", () => {
  it("writes the same data over short lines", () => {
    const value = { a: "x".repeat(50), list: [1, null, { deep: ["y".repeat(50), "z".repeat(50)] }], none: undefined, empty: {} };
    const text = readableJson(value, 80);
    expect(JSON.stringify(JSON.parse(text))).toBe(JSON.stringify(value));
    expect(Math.max(...text.split("\n").map((line) => line.length))).toBeLessThan(80);
  });
});
