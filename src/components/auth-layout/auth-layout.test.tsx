// @vitest-environment jsdom
import { cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { AuthLayout } from "./auth-layout";

afterEach(cleanup);

describe("AuthLayout", () => {
  it("keeps conditional choice, error and form panels in one spaced content column", () => {
    const { container } = render(
      <AuthLayout
        title="Choose your workspace"
        description="Open a workspace or create one."
      >
        <section aria-label="Existing workspaces">Workspace choices</section>
        <p role="alert">Unable to open this workspace.</p>
        <form aria-label="Create a workspace">Workspace form</form>
      </AuthLayout>,
    );
    const content = container.querySelector(
      '[data-slot="auth-layout-content"]',
    )!;
    expect(content).toHaveClass(
      "flex",
      "flex-col",
      "gap-6",
      "min-w-0",
      "w-full",
      "max-w-md",
    );
    expect(content.children).toHaveLength(3);
    expect(within(content as HTMLElement).getByRole("alert")).toHaveTextContent(
      "Unable to open",
    );
    expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
    expect(screen.getByText("Open a workspace or create one.")).toBeVisible();
  });

  it("keeps the content in document flow and reserves the split layout for wide screens", () => {
    const { container } = render(<AuthLayout title="Sign in">Form</AuthLayout>);
    const body = container.querySelector('[data-slot="auth-layout-body"]')!;
    expect(body).toHaveClass(
      "grid",
      "gap-8",
      "py-8",
      "lg:grid-cols-2",
      "min-w-0",
    );
    expect(body).not.toHaveClass("h-screen", "overflow-hidden", "grid-cols-2");
    expect(
      container.querySelector('[data-slot="auth-layout-header"]'),
    ).toBeNull();
    expect(
      container.querySelector('[data-slot="auth-layout-footer"]'),
    ).toBeNull();
  });

  it("owns a reusable frame while leaving identity, footer links and actions to the consumer", () => {
    const ref = { current: null };
    const { container } = render(
      <AuthLayout
        ref={ref}
        id="setup"
        title="Set up"
        eyebrow="Get started"
        header={<a href="/">Product</a>}
        aside={<p>Supplementary benefits</p>}
        footer={<a href="/privacy">Privacy</a>}
        className="p-8"
      >
        <form aria-label="Setup">Fields</form>
      </AuthLayout>,
    );
    expect(screen.getByRole("main")).toHaveAttribute("id", "setup");
    expect(ref.current).toBe(screen.getByRole("main"));
    expect(screen.getByRole("main")).toHaveClass("p-8");
    expect(screen.getByRole("main")).not.toHaveClass("p-4");
    expect(screen.getByRole("link", { name: "Privacy" })).toHaveAttribute(
      "href",
      "/privacy",
    );
    expect(
      container.querySelector('[data-slot="auth-layout-aside"]'),
    ).toHaveClass("hidden", "lg:block");
  });

  it("embeds in another page without a second main landmark or h1", () => {
    const ref = { current: null };
    render(
      <main>
        <h1>Examples</h1>
        <AuthLayout ref={ref} id="demo" headingLevel={3} title="Welcome back">Form</AuthLayout>
      </main>,
    );
    expect(ref.current).toHaveAttribute("id", "demo");
    expect(screen.getAllByRole("main")).toHaveLength(1);
    expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
    expect(screen.getByRole("heading", { level: 3, name: "Welcome back" })).toBeVisible();
  });

  it("stands in the middle, or at the top when asked", () => {
    const body = () => document.querySelector('[data-slot="auth-layout-body"]');
    const { rerender } = render(<AuthLayout title="Sign in">Form</AuthLayout>);
    expect(body()).toHaveClass("content-center", "lg:items-center");
    rerender(<AuthLayout title="Sign in" verticalAlign="top">Form</AuthLayout>);
    expect(body()).toHaveClass("content-start");
    expect(body()).not.toHaveClass("content-center", "lg:items-center");
  });

  it("keeps everything in one column at every width when centered", () => {
    const { container, rerender } = render(<AuthLayout title="Sign in" layout="centered" aside={<p>Why us</p>} footer="Private">Form</AuthLayout>);
    expect(container.querySelector('[data-layout="centered"]')).not.toBeNull();
    expect(container.innerHTML).not.toContain("lg:grid-cols-2");
    expect(screen.queryByText("Why us")).toBeNull();
    rerender(<AuthLayout title="Sign in" aside={<p>Why us</p>}>Form</AuthLayout>);
    expect(container.innerHTML).toContain("lg:grid-cols-2");
    expect(screen.getByText("Why us")).toBeInTheDocument();
  });
});
