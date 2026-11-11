// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { ComboBox } from "../components/combobox/combobox";
import { MultiComboBox } from "../components/multi-combobox/multi-combobox";
import { DialogClose } from "../components/dialog/dialog";
import { AlertDialog } from "../components/alert-dialog/alert-dialog";
import { Callout } from "../components/callout/callout";
import { Checklist } from "../components/callout/checklist";
import { RangeCalendar } from "../components/calendar/calendar";
import { KitProvider } from "./kit-provider";
import { KitMessagesProvider, useKitMessages } from "./kit-messages";

afterEach(cleanup);
function Controls() {
  const t = useKitMessages();
  return <div><button aria-label={t("Display options")}>{t("Clear")}</button><p role="status">{t("Loading {label}", { label: "Taken" })}</p></div>;
}

describe("KitMessagesProvider", () => {
  it("localizes defaults of internally composed controls while preserving explicit labels", () => {
    render(<KitProvider motion={false} messages={{ "Cancel": "Annuleren", "No results": "Geen resultaten", "Show details": "Details tonen", "Requirements": "Vereisten" }}>
      <DialogClose /><DialogClose>Zelf kiezen</DialogClose>
      <Callout title="Melding" collapsible>Details</Callout>
      <Checklist variant="compact" items={[{ id: "ready", label: "Gereed", state: "done" }]} />
      <ComboBox aria-label="Enkel" items={[]} /><MultiComboBox aria-label="Meerdere" items={[]} />
    </KitProvider>);
    expect(screen.getByRole("button", { name: "Annuleren" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Zelf kiezen" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Details tonen" })).toBeInTheDocument();
    expect(screen.getByRole("list", { name: "Vereisten" })).toBeInTheDocument();
    const input = screen.getByRole("combobox", { name: "Enkel" });
    act(() => input.focus());
    fireEvent.change(input, { target: { value: "x" } });
    expect(screen.getByText("Geen resultaten")).toBeInTheDocument();
  });

  it("localizes built-in range presets while keeping custom preset labels app-owned", () => {
    const { rerender } = render(<KitProvider motion={false} messages={{ "Last 7 days": "Afgelopen 7 dagen", "This month": "Deze maand", "Year to date": "Dit jaar" }}><RangeCalendar aria-label="Periode" presets /></KitProvider>);
    expect(screen.getByRole("button", { name: "Afgelopen 7 dagen" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Deze maand" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Dit jaar" })).toBeInTheDocument();
    rerender(<KitProvider motion={false} messages={{ "Last 7 days": "Afgelopen 7 dagen" }}><RangeCalendar aria-label="Periode" presets={[{ label: "Last 7 days", range: (date) => ({ start: date, end: date }) }]} /></KitProvider>);
    expect(screen.getByRole("button", { name: "Last 7 days" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Afgelopen 7 dagen" })).toBeNull();
  });

  it("translates the actual hold confirmation instruction read by screen readers", () => {
    render(<KitProvider motion={false} messages={{ "Press and hold for {seconds} seconds to confirm.": "Houd {seconds} seconden ingedrukt." }}><AlertDialog isOpen title="Verwijderen?" description="Bevestigen" confirmLabel="Verwijderen" confirmMode="hold" onConfirm={() => {}} /></KitProvider>);
    expect(screen.getByRole("button", { name: "Verwijderen" })).toHaveAccessibleDescription("Houd 1.2 seconden ingedrukt.");
  });

  it("inherits partial overrides and scopes them to its subtree", () => {
    render(<KitProvider motion={false} messages={{ "Display options": "Weergave", "Clear": "Wissen" }}>
      <KitMessagesProvider messages={{ "Display options": "Paneel", "Loading {label}": "{label} laden" }}><Controls /></KitMessagesProvider>
      <Controls />
    </KitProvider>);
    expect(screen.getByRole("button", { name: "Paneel" })).toHaveTextContent("Wissen");
    expect(screen.getByRole("button", { name: "Weergave" })).toHaveTextContent("Wissen");
    expect(screen.getAllByRole("status").map((node) => node.textContent)).toEqual(["Taken laden", "Loading Taken"]);
  });

  it("updates accessible names when the app changes language and falls back outside a provider", () => {
    const { rerender } = render(<KitMessagesProvider messages={{ "Display options": "Weergave" }}><Controls /></KitMessagesProvider>);
    expect(screen.getByRole("button", { name: "Weergave" })).toBeInTheDocument();
    rerender(<KitMessagesProvider messages={{ "Display options": "Affichage" }}><Controls /></KitMessagesProvider>);
    expect(screen.getByRole("button", { name: "Affichage" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Weergave" })).toBeNull();
    rerender(<Controls />);
    expect(screen.getByRole("button", { name: "Display options" })).toHaveTextContent("Clear");
  });
});
