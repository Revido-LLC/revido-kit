import { Linter, RuleTester } from "eslint";
import { describe, expect, it } from "vitest";
import noMargin from "../eslint/no-margin.js";
import { findMargins } from "../eslint/restyle.js";

RuleTester.describe = describe;
RuleTester.it = it;
RuleTester.itOnly = it.only;

const languageOptions = { ecmaVersion: "latest", sourceType: "module", parserOptions: { ecmaFeatures: { jsx: true } } } as const;

new RuleTester({ languageOptions }).run("no-margin", noMargin as never, {
  valid: [
    '<div className="flex flex-col gap-4 p-4" />',
    '<h2 className="m-0 sm:mt-0">Title</h2>',
    '<div className="scroll-mt-4 min-w-0 max-w-md" />',
    '<div className={`mt-${size}`} />',
    '<div title="mt-4" />',
    'const text = "mt-4";',
    'track("mt-4");',
    '<div className={cn("tab", view === "my-tasks" && "font-medium", kind !== "m-wide" ? styles["mt-4"] : "p-2")} />',
    "<div style={{ margin: 0, marginTop: '0px', padding: 4 }} />",
    '// spacing-exception: the picture reaches the edge of the card\n<img className="-mx-4" />',
    '<div>\n{/* spacing-exception: the picture reaches the edge of the card */}\n<img\n  alt="" className={cn("-mx-4", wide && "md:-mx-6")} />\n</div>',
    'const look = cn(\n  // spacing-exception: lines up with the rail\n  "ms-2",\n);',
  ].map((code) => ({ code })),
  invalid: [
    '<div className="mt-4" />',
    '<div className={cn("flex", open && "md:-mx-2")} />',
    '<div className={`flex mb-2 ${more}`} />',
    '<Card headerClassName="mb-2" />',
    '<div className="space-y-2" />',
    '<div className="[&_p]:mt-2" />',
    '<div className="[margin-top:4px]" />',
    '<div className="mx-auto max-w-md" />',
    'const look = cva("mt-2");',
    '<Toaster classNames={{ toast: "mt-2" }} />',
    '<div className={view === "my-tasks" ? "mt-2" : "p-2"} />',
    "<div style={{ marginTop: 4 }} />",
    '// spacing-exception:\n<div className="mt-4" />',
    '// spacing-exception: far away\n\n<div className="mt-4" />',
  ].map((code) => ({ code, errors: [{ messageId: "margin" }] })),
});

describe("no-margin", () => {
  const message = (code: string) => new Linter().verify(code, { plugins: { kit: { rules: { "no-margin": noMargin } } }, rules: { "kit/no-margin": "error" }, languageOptions } as never)[0]!.message;

  it("says what to write instead", () => {
    expect(message('<div className="p-2 mt-4" />')).toContain("Margin as spacing: mt-4. Put `gap-*` on the parent `flex` or `grid`");
    expect(message('<div className="mx-auto" />')).toContain("Align on the parent: `justify-center`");
    expect(message('<div className="-mx-4" />')).toContain("Put the padding on the parts that need it");
  });

  it("finds margins behind variants and leaves resets alone", () => {
    expect(findMargins(["hover:!-mt-2", "mt-2", "mt-2", "m-0", "m-[0px]", "ms-auto", "space-x-reverse", "min-w-0", "max-w-xs"])).toEqual(["hover:!-mt-2", "mt-2", "ms-auto"]);
  });
});
