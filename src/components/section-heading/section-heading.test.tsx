// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { SectionHeading } from "./section-heading";

afterEach(cleanup);

describe("SectionHeading", () => {
  it("is a heading of the asked level that can name its section", () => {
    render(<section aria-labelledby="team"><SectionHeading headingId="team" level={3} title="Team" count={0} description="Who can open it" actions={<button>Invite</button>} /></section>);
    expect(screen.getByRole("heading", { level: 3, name: "Team" })).toBeVisible();
    expect(screen.getByRole("region", { name: "Team" })).toHaveTextContent("Team0InviteWho can open it");
  });

  it("leaves out what it was not given", () => {
    const { container } = render(<SectionHeading title="Team" actions={false} description={null} />);
    expect(container.querySelector('[data-slot="section-heading-actions"], [data-slot="section-heading-description"], [data-slot="count-chip"]')).toBeNull();
    expect(screen.getByRole("heading", { level: 2 })).toHaveClass("m-0", "text-base");
  });
});
