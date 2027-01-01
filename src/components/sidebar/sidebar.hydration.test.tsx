// @vitest-environment jsdom
import { act, cleanup } from "@testing-library/react";
import { hydrateRoot } from "react-dom/client";
import { renderToString } from "react-dom/server";
import { afterEach, expect, it, vi } from "vitest";
import { Sidebar, SidebarProvider } from "./sidebar";

afterEach(() => { cleanup(); vi.unstubAllGlobals(); document.body.innerHTML = ""; });

/** The width of the window is unknown on the server and while hydrating, so a desktop seems to become wide then. */
async function hydrateOnDesktop(props: { mobileOpen?: boolean }) {
  vi.stubGlobal("matchMedia", (query: string) => ({ matches: /min-width|>=/.test(query), media: query, addEventListener() {}, removeEventListener() {} }));
  const onMobileOpenChange = vi.fn();
  const app = <SidebarProvider {...props} onMobileOpenChange={onMobileOpenChange}><Sidebar>Navigation</Sidebar></SidebarProvider>;
  const container = document.body.appendChild(document.createElement("div"));
  container.innerHTML = renderToString(app);
  const root = await act(async () => hydrateRoot(container, app));
  await act(async () => root.unmount());
  return onMobileOpenChange;
}

it("does not report the phone sheet as closed on a desktop, where it never opened", async () => {
  expect(await hydrateOnDesktop({})).not.toHaveBeenCalled();
});

it("closes a sheet that is open when its place turns out to be wide", async () => {
  expect((await hydrateOnDesktop({ mobileOpen: true })).mock.calls).toEqual([[false]]);
});
