// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { Input } from "../components/input/input";
import { TextField } from "../components/input/text-field";
import { SearchField } from "../components/search-field/search-field";

afterEach(cleanup);

describe("keyboard hints for phones", () => {
  it("fit the input type", () => {
    render(<><Input aria-label="Plain email" type="email" /><TextField label="Site" type="url" /><TextField label="Phone" type="tel" /><SearchField aria-label="Search" /><TextField label="Name" /></>);
    for (const [name, mode] of [["Plain email", "email"], ["Site", "url"]] as const) {
      const input = screen.getByRole("textbox", { name });
      expect(input).toHaveAttribute("inputmode", mode);
      expect(input).toHaveAttribute("autocapitalize", "none");
      expect(input).toHaveAttribute("autocorrect", "off");
    }
    expect(screen.getByRole("textbox", { name: "Phone" })).toHaveAttribute("inputmode", "tel");
    expect(screen.getByRole("searchbox")).toHaveAttribute("enterkeyhint", "search");
    for (const hint of ["inputmode", "autocapitalize", "autocorrect", "enterkeyhint"]) expect(screen.getByRole("textbox", { name: "Name" })).not.toHaveAttribute(hint);
  });

  it("give way to what the app asks for", () => {
    render(<><Input aria-label="Plain" type="email" inputMode="text" /><TextField label="Site" type="url" autoCapitalize="words" enterKeyHint="go" /><SearchField aria-label="Search" enterKeyHint="done" /></>);
    expect(screen.getByRole("textbox", { name: "Plain" })).toHaveAttribute("inputmode", "text");
    expect(screen.getByRole("textbox", { name: "Site" })).toHaveAttribute("autocapitalize", "words");
    expect(screen.getByRole("textbox", { name: "Site" })).toHaveAttribute("enterkeyhint", "go");
    expect(screen.getByRole("searchbox")).toHaveAttribute("enterkeyhint", "done");
  });
});
