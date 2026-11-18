// @vitest-environment jsdom

import { cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { meta } from "./kbd.examples";

afterEach(cleanup);

describe("Kbd preview", () => {
  it("renders one compact sample inside the overview card", () => {
    expect(meta.preview).toBeTypeOf("function");
    const { container } = render(<div className="w-(--size-step-80) p-4">{meta.preview!()}</div>);
    expect(container.querySelectorAll('[data-slot="kbd-group"]')).toHaveLength(1);
    expect(container.querySelectorAll("kbd")).toHaveLength(2);
    expect(container.querySelector("table, [role=table], .flex-wrap, .overflow-x-auto, .overflow-x-scroll")).not.toBeInTheDocument();
  });
});
