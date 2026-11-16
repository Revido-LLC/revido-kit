import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { Reveal } from "./reveal";

describe("Reveal", () => {
  it("server renders the content with a CSS entrance on the requested element", () => {
    const html = renderToStaticMarkup(<Reveal as="section" delay="90ms" aria-label="Overview">Ready</Reveal>);
    expect(html).toContain("<section");
    expect(html).toContain('data-slot="reveal"');
    expect(html).toContain("animate-enter");
    expect(html).toContain("--enter-delay:90ms");
    expect(html).toContain("Ready</section>");
    expect(html).not.toContain("opacity:0");
  });
});
