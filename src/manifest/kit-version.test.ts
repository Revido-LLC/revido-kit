import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import pkg from "../../package.json";
import { manifest } from "./index";

// build:docs stamps the package version into the manifest. A release that runs `changeset version`
// without build:docs afterwards would publish a manifest (and catalog ids) naming the previous version.
describe("manifest kitVersion", () => {
  it("matches the package version in the module and the published JSON", () => {
    expect(manifest.kitVersion).toBe(pkg.version);
    const json = JSON.parse(readFileSync(join(__dirname, "../generated/manifest.json"), "utf8")) as { kitVersion: string };
    expect(json.kitVersion).toBe(pkg.version);
  });
});
