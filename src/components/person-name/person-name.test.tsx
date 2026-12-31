// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { PersonName } from "./person-name";

afterEach(cleanup);
const avatar = () => document.querySelector('[data-slot="avatar"]')!;

describe("PersonName", () => {
  it("says the name once and makes the picture as high as the text", () => {
    const { rerender } = render(<PersonName name=" Ada Lovelace " />);
    expect(screen.getByText("Ada Lovelace")).toHaveAttribute("title", "Ada Lovelace");
    expect(screen.queryByRole("img")).toBeNull();
    expect(avatar()).toHaveClass("size-(--size-step-5)");
    rerender(<PersonName name="Ada Lovelace" description="Lead" />);
    expect(avatar()).toHaveClass("size-(--size-step-8)");
  });

  it("says that there is nobody, in the app's words when it has them", () => {
    render(<><PersonName name={null} /><PersonName name=" " fallback="No owner yet" /></>);
    expect(screen.getByText("Unassigned")).toBeVisible();
    expect(screen.getByText("No owner yet")).toBeVisible();
    expect(avatar()).toBeNull();
  });
});
