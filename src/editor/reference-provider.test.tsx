// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { EditorProvider, useReferenceSources } from "./reference-provider";
import type { ReferenceSource } from "./types";

afterEach(cleanup);
const source = (id: string, label: string): ReferenceSource => ({ id, label, search: async () => [] });
function Sources({ sources }: { sources?: ReferenceSource[] }) {
  const resolved = useReferenceSources(sources);
  return <div>{resolved.map((item) => item.label).join(", ")}</div>;
}
describe("EditorProvider", () => {
  it("shares sources and lets an editor override a source by id while adding its own", () => {
    render(<EditorProvider sources={[source("user", "People"), source("doc", "Docs")]}>
      <Sources sources={[source("doc", "Project docs"), source("issue", "Issues")]} />
    </EditorProvider>);
    expect(screen.getByText("People, Project docs, Issues")).toBeInTheDocument();
  });
  it("updates source configuration without losing consumer defaults", () => {
    const view = render(<EditorProvider sources={[source("user", "People")]}><Sources /></EditorProvider>);
    view.rerender(<EditorProvider sources={[source("project", "Projects")]}><Sources /></EditorProvider>);
    expect(screen.getByText("Projects")).toBeInTheDocument();
  });
  it("uses per-editor sources without requiring a provider", () => {
    render(<Sources sources={[source("issue", "Issues")]} />);
    expect(screen.getByText("Issues")).toBeInTheDocument();
  });
});
