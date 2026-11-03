import { readFileSync, existsSync } from "node:fs";
import { describe, expect, it } from "vitest";

const pkg = JSON.parse(readFileSync("package.json", "utf8"));
const changesets = JSON.parse(readFileSync(".changeset/config.json", "utf8"));

describe("public package metadata", () => {
  it("declares public distribution and an explicit license", () => {
    expect(pkg.license).toBe("MIT");
    expect(pkg.publishConfig.access).toBe("public");
    expect(pkg.publishConfig.registry).toBe("https://registry.npmjs.org");
    expect(changesets.access).toBe("public");
    expect(changesets.baseBranch).toBe("staging");
  });
  it("includes both project and bundled font notices", () => {
    expect(pkg.files).toContain("LICENSE");
    expect(pkg.files).toContain("THIRD_PARTY_NOTICES.md");
    expect(existsSync("fonts/LICENSE.txt")).toBe(true);
  });
  it("does not require local workspace dependencies at runtime", () => {
    expect(JSON.stringify({...pkg.dependencies, ...pkg.peerDependencies})).not.toMatch(/workspace:|file:|link:/);
  });
});
