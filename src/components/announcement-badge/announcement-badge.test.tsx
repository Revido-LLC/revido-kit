// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { AnnouncementBadge } from "./announcement-badge";
import { examples, meta } from "./announcement-badge.examples";

afterEach(cleanup);

describe("AnnouncementBadge examples", () => {
  it("registers metadata and renders every example cleanly", () => {
    expect(meta.component).toBe("AnnouncementBadge");
    expect(meta.category).toBe("data-display");
    expect(meta.whenToUse.length).toBeGreaterThan(0);
    expect(meta.whenNotToUse.length).toBeGreaterThan(0);
    for (const example of examples) {
      expect(example.description?.trim()).toBeTruthy();
      const view = render(example.render());
      expect(view.container.querySelector('[data-slot="announcement-badge"]')).not.toBeNull();
      view.unmount();
    }
  });
});

describe("AnnouncementBadge", () => {
  it("renders a non-interactive pill when no href is passed", () => {
    const { container } = render(
      <AnnouncementBadge lead="New" title="Circular gauges are live" icon="sparkles" />,
    );
    const root = container.querySelector('[data-slot="announcement-badge"]')!;
    expect(root.tagName.toLowerCase()).toBe("span");
    expect(root).toHaveAttribute("data-variant", "surface");
    expect(root).toHaveAttribute("data-tone", "primary");
    expect(root).toHaveTextContent("New");
    expect(root).toHaveTextContent("Circular gauges are live");
    expect(container.querySelector(".lucide-sparkles")).not.toBeNull();
    expect(container.querySelector(".lucide-chevron-right")).toBeNull();
    expect(screen.queryByRole("link")).toBeNull();
  });

  it("renders the leading icon once, inside the lead pill", () => {
    const { container, rerender } = render(<AnnouncementBadge lead="New" title="Icon in the pill" icon="sparkles" />);
    const lead = container.querySelector('[data-slot="badge"]')!;
    expect(lead).toHaveTextContent("New");
    expect(lead.querySelector(".lucide-sparkles")).not.toBeNull();
    expect(container.querySelectorAll(".lucide-sparkles")).toHaveLength(1);

    rerender(<AnnouncementBadge variant="soft" tone="info" lead="Beta" title="Soft lead" icon="check" href="/changelog" />);
    const softLead = container.querySelector('[data-slot="announcement-badge-lead"]')!;
    expect(softLead).toHaveTextContent("Beta");
    expect(softLead.querySelector(".lucide-check")).not.toBeNull();
    expect(container.querySelectorAll(".lucide-check")).toHaveLength(1);
  });

  it("renders an accessible React Aria link with trailing chevron for safe URLs", () => {
    const { rerender, container } = render(
      <AnnouncementBadge lead="v0.25" title="Read the release notes" href="/changelog" tone="success" variant="soft" />,
    );
    const internalLink = screen.getByRole("link", { name: /v0\.25.*Read the release notes/i });
    expect(internalLink).toHaveAttribute("href", "/changelog");
    expect(internalLink).toHaveAttribute("data-slot", "announcement-badge");
    expect(internalLink).toHaveAttribute("data-variant", "soft");
    expect(internalLink).toHaveAttribute("data-tone", "success");
    expect(container.querySelector(".lucide-chevron-right")).not.toBeNull();

    rerender(
      <AnnouncementBadge lead="Docs" title="Explore composition specs" href="https://kit.revido.co/docs" />,
    );
    expect(screen.getByRole("link")).toHaveAttribute("href", "https://kit.revido.co/docs");
  });

  it.each([
    "javascript:alert(1)",
    "data:text/html,evil",
    "//evil.example",
  ])("degrades untrusted href %s to a non-interactive span without chevron", (unsafeHref) => {
    const { container } = render(
      <AnnouncementBadge lead="Alert" title="Untrusted target" href={unsafeHref} />,
    );
    const root = container.querySelector('[data-slot="announcement-badge"]')!;
    expect(root.tagName.toLowerCase()).toBe("span");
    expect(root).not.toHaveAttribute("href");
    expect(screen.queryByRole("link")).toBeNull();
    expect(container.querySelector(".lucide-chevron-right")).toBeNull();
  });
});
