// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { createRef } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Input } from "./input";
import { TextField } from "./text-field";
import { KitProvider } from "../../providers/kit-provider";

afterEach(cleanup);

describe("Input", () => {
  it("is a native input that forwards ref, props and events", () => {
    const ref = createRef<HTMLInputElement>();
    const onChange = vi.fn();
    render(<Input ref={ref} aria-label="Name" name="name" type="email" onChange={onChange} />);
    const input = screen.getByRole("textbox", { name: "Name" });
    expect(input.tagName).toBe("INPUT");
    expect(ref.current).toBe(input);
    expect(input.getAttribute("type")).toBe("email");
    expect(input.getAttribute("name")).toBe("name");
    expect(input.getAttribute("data-slot")).toBe("input");
    fireEvent.change(input, { target: { value: "a@b.co" } });
    expect(onChange).toHaveBeenCalledTimes(1);
  });

  it("uses Kit field tokens and lets className win", () => {
    render(<Input aria-label="Name" className="h-(--size-step-9)" />);
    const className = screen.getByRole("textbox").className;
    expect(className).toContain("rounded-control");
    expect(className).toContain("bg-background-control");
    expect(className).toContain("aria-invalid:border-destructive");
    expect(className).toContain("h-(--size-step-9)");
    expect(className).not.toContain("h-control-height-md");
  });
});

describe("Input size", () => {
  it("defaults to md with h-control and data-size", () => {
    render(<Input aria-label="Name" />);
    const input = screen.getByRole("textbox");
    expect(input.getAttribute("data-size")).toBe("md");
    expect(input.className).toContain("h-control-height-md");
    expect(input.className).not.toContain("h-control-height-sm");
    expect(input.className).toContain("px-2.5");
    expect(input.className).toContain("text-body");
  });

  it("compact swaps to the compact height, padding and text like Select", () => {
    render(<Input aria-label="Name" size="compact" />);
    const input = screen.getByRole("textbox");
    expect(input.getAttribute("data-size")).toBe("compact");
    const tokens = input.className.split(/\s+/);
    expect(tokens).toContain("h-control-height-sm");
    expect(tokens).not.toContain("h-control-height-md");
    expect(tokens).toContain("px-2");
    expect(tokens).not.toContain("px-2.5");
    expect(tokens).toContain("text-xs");
    expect(tokens).not.toContain("text-body");
  });

  it("never forwards a Kit size as a native attribute", () => {
    render(<Input aria-label="Name" size="compact" />);
    expect(screen.getByRole("textbox").hasAttribute("size")).toBe(false);
  });

  it("forwards a numeric size to the native attribute and keeps md (deprecated compatibility)", () => {
    render(<Input aria-label="Name" size={20} />);
    const input = screen.getByRole("textbox");
    expect(input.getAttribute("size")).toBe("20");
    expect(input.getAttribute("data-size")).toBe("md");
    const tokens = input.className.split(/\s+/);
    expect(tokens).toContain("h-control-height-md");
    expect(tokens).toContain("px-2.5");
    expect(tokens).toContain("text-body");
    expect(tokens).not.toContain("h-control-height-sm");
  });
});

describe("TextField", () => {
  it("wires label and description to the input", () => {
    render(<TextField label="Project name" description="Visible to the client." />);
    const input = screen.getByRole("textbox", { name: "Project name" });
    const describedBy = input.getAttribute("aria-describedby") ?? "";
    expect(describedBy).not.toBe("");
    expect(document.getElementById(describedBy.split(" ")[0]!)?.textContent).toBe("Visible to the client.");
  });

  it("shows the error message when invalid", () => {
    render(<TextField label="Email" isInvalid errorMessage="Enter a valid email." />);
    expect(screen.getByText("Enter a valid email.")).toBeTruthy();
    expect(screen.getByRole("textbox", { name: "Email" }).getAttribute("aria-invalid")).toBe("true");
  });

  it("renders a textarea when multiline", () => {
    render(<TextField label="Notes" multiline />);
    expect(screen.getByRole("textbox", { name: "Notes" }).tagName).toBe("TEXTAREA");
  });

  it("renders a label action in the label row and keeps the input labelled", () => {
    render(<TextField label="Password" labelAction={<a href="/forgot-password">Forgot password?</a>} />);
    const input = screen.getByRole("textbox", { name: "Password" });
    const label = document.querySelector('[data-slot="label"]')!;
    const action = screen.getByRole("link", { name: "Forgot password?" });
    expect(label.parentElement).toBe(action.parentElement);
    expect(action.parentElement).toHaveClass("flex", "items-center", "justify-between", "gap-2");
    expect(label.id).not.toBe("");
    expect(input).toHaveAttribute("aria-labelledby", label.id);
  });

  it("aligns a label action to the end when there is no visible label", () => {
    render(<TextField aria-label="Password" labelAction={<a href="/forgot-password">Forgot password?</a>} />);
    const action = screen.getByRole("link", { name: "Forgot password?" });
    expect(action.parentElement).toHaveClass("flex", "items-center", "justify-end");
    expect(screen.getByRole("textbox", { name: "Password" })).toBeTruthy();
  });

  describe("adornments", () => {
    it("keeps the bare input untouched without an adornment", () => {
      render(<TextField label="Name" />);
      expect(document.querySelector('[data-slot="input-group"]')).toBeNull();
      expect(document.querySelector('[data-slot="field-adornment"]')).toBeNull();
    });

    it("puts a start and end unit inside one frame around the input", () => {
      render(<TextField label="Price" startAdornment="€" endAdornment="EUR" />);
      const input = screen.getByRole("textbox", { name: "Price" });
      const group = document.querySelector('[data-slot="input-group"]')!;
      const adornments = group.querySelectorAll('[data-slot="field-adornment"]');
      expect(Array.from(adornments, (node) => node.textContent)).toEqual(["€", "EUR"]);
      // Unit, input, unit in one row; the frame (border) is the group, not the input.
      expect(Array.from(group.children)).toEqual([adornments[0], input, adornments[1]]);
      expect(group).toHaveClass("border", "rounded-control", "flex");
      expect(input).not.toHaveClass("border");
      expect(input).toHaveClass("flex-1");
    });

    it("focuses the input when a unit is pressed, so the whole frame acts as the field", () => {
      render(<TextField label="Price" endAdornment="EUR" />);
      fireEvent.mouseDown(screen.getByText("EUR"));
      expect(screen.getByRole("textbox", { name: "Price" })).toHaveFocus();
    });

    it("leaves an interactive unit its own press", () => {
      render(<TextField label="Price" endAdornment={<button type="button">EUR</button>} />);
      fireEvent.mouseDown(screen.getByRole("button", { name: "EUR" }));
      expect(screen.getByRole("textbox", { name: "Price" })).not.toHaveFocus();
    });

    it("carries invalid and disabled state on the frame and still labels the input", () => {
      const { rerender } = render(<TextField label="Price" endAdornment="EUR" isInvalid errorMessage="Too high" />);
      expect(document.querySelector('[data-slot="input-group"]')).toHaveAttribute("data-invalid", "true");
      expect(screen.getByRole("textbox", { name: "Price" })).toHaveAttribute("aria-invalid", "true");
      rerender(<TextField label="Price" endAdornment="EUR" isDisabled />);
      expect(document.querySelector('[data-slot="input-group"]')).toHaveAttribute("data-disabled", "true");
    });

    it("ignores adornments on a multi-line field", () => {
      render(<TextField label="Notes" multiline startAdornment="€" />);
      expect(document.querySelector('[data-slot="field-adornment"]')).toBeNull();
    });
  });
});

describe("Input and TextField shape", () => {
  it("Input defaults to control and takes pill", () => {
    render(<><Input aria-label="Default" /><Input aria-label="Pill" shape="pill" /></>);
    expect(screen.getByLabelText("Default")).toHaveClass("rounded-control");
    expect(screen.getByLabelText("Pill")).toHaveClass("rounded-pill");
    expect(screen.getByLabelText("Pill")).not.toHaveClass("rounded-control");
  });

  it("takes the corners of the theme's buttons with shape=button", () => {
    const { container } = render(<><Input aria-label="Bare" shape="button" /><TextField aria-label="Amount" shape="button" startAdornment="EUR" /></>);
    expect(screen.getByLabelText("Bare")).toHaveClass("rounded-button");
    expect(container.querySelector("[data-slot=input-group]")).toHaveClass("rounded-button");
  });

  it("TextField single line and adorned follow shape; multiline stays control", () => {
    const { container, rerender } = render(<TextField aria-label="Name" shape="pill" />);
    expect(container.querySelector("input")).toHaveClass("rounded-pill");
    rerender(<TextField aria-label="Name" shape="pill" startAdornment="EUR" />);
    expect(container.querySelector("[data-slot=input-group]")).toHaveClass("rounded-pill");
    rerender(<TextField aria-label="Name" shape="pill" multiline />);
    expect(container.querySelector("textarea")).toHaveClass("rounded-control");
    rerender(<TextField aria-label="Name" />);
    expect(container.querySelector("input")).toHaveClass("rounded-control");
  });
});

describe("TextField prefix, suffix, and copyable", () => {
  it("renders flush prefix and suffix segments whose pointer press focuses the input", () => {
    render(<TextField label="Workspace URL" prefix="https://" suffix=".revido.co" defaultValue="acme" />);
    const group = document.querySelector('[data-slot="input-group"]')!;
    const prefixEl = document.querySelector('[data-slot="field-prefix"]')!;
    const suffixEl = document.querySelector('[data-slot="field-suffix"]')!;
    expect(group).toHaveClass("ps-0", "pe-0");
    expect(prefixEl).toHaveClass("border-e");
    expect(prefixEl).toHaveTextContent("https://");
    expect(suffixEl).toHaveClass("border-s");
    expect(suffixEl).toHaveTextContent(".revido.co");

    fireEvent.mouseDown(prefixEl);
    expect(screen.getByRole("textbox", { name: "Workspace URL" })).toHaveFocus();
  });

  it("copies the assembled live value on copyable fields and announces Copied", async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "clipboard", { configurable: true, value: { writeText } });
    Object.defineProperty(window, "isSecureContext", { configurable: true, value: true });

    render(<TextField label="Webhook URL" prefix="https://" defaultValue="hooks.revido.co/abc" copyable />);
    const input = screen.getByRole("textbox", { name: "Webhook URL" });
    fireEvent.change(input, { target: { value: "hooks.revido.co/xyz" } });

    const copyBtn = screen.getByRole("button", { name: "Copy Webhook URL" });
    fireEvent.click(copyBtn);

    await waitFor(() => {
      expect(writeText).toHaveBeenCalledWith("https://hooks.revido.co/xyz");
      expect(screen.getByRole("button", { name: "Copied" })).toBeInTheDocument();
      expect(screen.getByRole("status")).toHaveTextContent("Copied");
    });
  });

  it("disables copy when empty or disabled and honors KitProvider message overrides", () => {
    const { rerender } = render(
      <KitProvider messages={{ "Copy {label}": "Copiar {label}", Copied: "Copiado" }}>
        <TextField label="API Key" defaultValue="" copyable />
      </KitProvider>,
    );
    expect(screen.getByRole("button", { name: "Copiar API Key" })).toBeDisabled();

    rerender(
      <KitProvider messages={{ "Copy {label}": "Copiar {label}", Copied: "Copiado" }}>
        <TextField label="API Key" defaultValue="rk_live_123" isDisabled copyable />
      </KitProvider>,
    );
    expect(screen.getByRole("button", { name: "Copiar API Key" })).toBeDisabled();
  });

  it("can leave out the mark of a required field, which stays required", () => {
    const { container, rerender } = render(<KitProvider><TextField label="Email" isRequired /></KitProvider>);
    expect(container.querySelector("label")).toHaveAttribute("data-required", "true");
    rerender(<KitProvider><TextField label="Email" isRequired hideRequiredMark /></KitProvider>);
    expect(container.querySelector("label")).not.toHaveAttribute("data-required");
    expect(screen.getByRole("textbox", { name: "Email" })).toBeRequired();
  });
});

describe("touch", () => {
  it("makes a bare field 44px high to press around a frame that looks the same", () => {
    const { container } = render(<TextField label="Name" />);
    const area = container.querySelector("[data-slot=field-touch-area]")!;
    expect(area).toContainElement(screen.getByRole("textbox", { name: "Name" }));
    expect(area.className).toContain("pointer-coarse:");
    fireEvent.click(area);
    expect(screen.getByRole("textbox", { name: "Name" })).toHaveFocus();
  });
});

it("gives a bare input a taller area to press only when asked, with the same input inside", () => {
  const ref = { current: null as HTMLInputElement | null };
  const { container, rerender } = render(<Input aria-label="Client" ref={ref} />);
  expect(container.firstElementChild).toBe(screen.getByRole("textbox"));
  const classes = screen.getByRole("textbox").className;
  rerender(<Input aria-label="Client" ref={ref} hasTouchArea />);
  const input = screen.getByRole("textbox", { name: "Client" });
  expect(ref.current).toBe(input);
  expect(input.className).toBe(classes);
  expect(input).not.toHaveAttribute("hastoucharea");
  const area = input.closest('[data-slot="field-touch-area"]')!;
  fireEvent.click(area);
  expect(input).toHaveFocus();
});
