// @vitest-environment jsdom

import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { meta } from "./record-section.examples";

afterEach(cleanup);

describe("RecordSection preview", () => {
  it("starts with one compact header and reveals its list on request", () => {
    render(<>{meta.preview!()}</>);
    const heading = screen.getByRole("button", { name: /Tasks/ });
    expect(heading).toHaveAttribute("aria-expanded", "false");
    expect(screen.getByText("Task 1")).not.toBeVisible();
    fireEvent.click(heading);
    expect(heading).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByText("Task 1")).toBeVisible();
    expect(screen.getByText("Task 2")).toBeVisible();
  });
});
