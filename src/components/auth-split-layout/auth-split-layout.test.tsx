// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { examples, meta } from "./auth-split-layout.examples";
import { AuthSplitLayout } from "./auth-split-layout";

afterEach(cleanup);

describe("AuthSplitLayout", () => {
  it("renders one h1, the brand panel and the form side", () => {
    const { container } = render(
      <AuthSplitLayout title="Sign in" description="Welcome back." brand={<strong>Acme</strong>} tagline="Ship smarter." brandFooter="© Acme" footer="Create account">
        <button type="submit">Continue</button>
      </AuthSplitLayout>,
    );
    expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
    expect(screen.getByRole("heading", { level: 1, name: "Sign in" })).toBeInTheDocument();
    expect(screen.getByRole("main")).toContainElement(screen.getByRole("button", { name: "Continue" }));
    const panel = container.querySelector('[data-slot="auth-split-layout-brand"]')!;
    expect(panel).toHaveAttribute("data-tone", "primary");
    expect(panel).toHaveClass("bg-primary", "lg:w-5/12");
    expect(panel.firstElementChild).toHaveClass("lg:sticky", "lg:top-0", "lg:h-dvh");
    expect(container.querySelector('[data-slot="auth-split-layout-tagline"]')).toHaveClass("hidden", "lg:flex");
    expect(container.querySelector('[data-slot="auth-split-layout-brand-footer"]')).toHaveClass("hidden", "lg:block");
    expect(container.querySelector('[data-slot="auth-split-layout-footer"]')).toHaveTextContent("Create account");
  });

  it("puts utilities in the phone band and at the top of the form side from lg", () => {
    const { container } = render(<AuthSplitLayout title="Sign in" brand="Acme" utilities={<span>EN</span>}>form</AuthSplitLayout>);
    const band = container.querySelector('[data-slot="auth-split-layout-utilities"][data-placement="band"]')!;
    const form = container.querySelector('[data-slot="auth-split-layout-utilities"][data-placement="form"]')!;
    expect(band).toHaveClass("lg:hidden");
    expect(form).toHaveClass("hidden", "lg:flex");
    expect(container.querySelector('[data-slot="auth-split-layout-brand"]')).toContainElement(band as HTMLElement);
  });

  it("supports a muted brand tone and a reading column", () => {
    const { container } = render(<AuthSplitLayout title="Terms" brand="Acme" brandTone="muted" width="reading">text</AuthSplitLayout>);
    expect(container.querySelector('[data-slot="auth-split-layout-brand"]')).toHaveClass("bg-background-sunken");
    expect(container.querySelector('[data-slot="auth-split-layout-column"]')).toHaveClass("max-w-2xl");
  });

  it("renders its preview and examples", () => {
    expect(render(<>{meta.preview!()}</>).container.querySelector('[data-slot="auth-split-layout"]')).toBeInTheDocument();
    cleanup();
    for (const example of examples) {
      const { container, unmount } = render(<>{example.render()}</>);
      expect(container.querySelector('[data-slot="auth-split-layout"]')).toBeInTheDocument();
      unmount();
    }
  });
});
