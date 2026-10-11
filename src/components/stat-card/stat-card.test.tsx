// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { StatCard } from "./stat-card";

afterEach(cleanup);

describe("StatCard", () => {
  it("shows a labelled metric and context on the card surface", () => {
    render(<StatCard label="Net credit" value="2.25 SP" detail="This period" />);
    expect(screen.getByText("Net credit")).toBeTruthy();
    expect(screen.getByText("2.25 SP")).toBeTruthy();
    expect(screen.getByText("This period")).toBeTruthy();
    expect(document.querySelector("[data-slot=stat-card]")).toBeTruthy();
  });
});
