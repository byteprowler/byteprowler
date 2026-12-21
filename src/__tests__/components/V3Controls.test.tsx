import { Popover } from "@/components/v3/Overlays";
import { Combobox, Select } from "@/components/v3/Selection";
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { useState } from "react";
import { Accordion, Tabs } from "@/components/v3/Disclosure";
import { Button, Choice, ChoiceGroup, Feedback, Field, Input, Range } from "@/components/v3/Controls";

describe("V3 control contracts", () => {
  it("keeps pending and disabled actions from activating", () => {
    const activate = vi.fn();
    const { rerender } = render(<Button onClick={activate}>Send sample</Button>);
    fireEvent.click(screen.getByRole("button", { name: "Send sample" }));
    expect(activate).toHaveBeenCalledTimes(1);
    rerender(<Button onClick={activate} pending>Send sample</Button>);
    fireEvent.click(screen.getByRole("button"));
    expect(screen.getByRole("button")).toBeDisabled();
    expect(screen.getByRole("button")).toHaveAttribute("aria-busy", "true");
    expect(activate).toHaveBeenCalledTimes(1);
  });

  it("keeps label, hint and error separate and associated", () => {
    render(<Field label="Reply address" required hint="Use a fixture." error="Enter an address.">{({ id, invalid, describedBy }) =>
      <Input id={id} aria-invalid={invalid} aria-describedby={describedBy} required />}</Field>);
    const field = screen.getByRole("textbox", { name: "Reply address" });
    expect(field).toBeRequired();
    expect(field).toHaveAttribute("aria-invalid", "true");
    expect(field).toHaveAccessibleDescription("Use a fixture. Enter an address.");
  });

  it("filters custom results and commits the keyboard-highlighted item", () => {
    const choose = vi.fn();
    function Harness() {
      const [query, setQuery] = useState("");
      return <Combobox label="Stock" query={query} setQuery={setQuery} value="paper" onChange={choose}
        options={[{ value: "paper", label: "Paper" }, { value: "clay", label: "Clay" }]}/>;
    }
    render(<Harness />);
    const input = screen.getByRole("combobox", { name: "Stock" });
    fireEvent.change(input, { target: { value: "missing" } });
    expect(screen.getByRole("status")).toHaveTextContent("No options match.");
    expect(choose).not.toHaveBeenCalled();
    fireEvent.change(input, { target: { value: "cl" } });
    fireEvent.keyDown(input, { key: "ArrowDown" });
    expect(input.getAttribute("aria-activedescendant")).toBe(screen.getByRole("option", { name: "Clay" }).id);
    fireEvent.keyDown(input, { key: "Enter" });
    expect(choose).toHaveBeenCalledWith("clay");
    expect(input).toHaveAttribute("aria-expanded", "false");
  });

  it("typeaheads through enabled options and dismisses on Escape and outside press", () => {
    const choose = vi.fn();
    render(<Select label="Stock" value="paper" onChange={choose} options={[
      { value: "paper", label: "Paper" }, { value: "foil", label: "Foil", disabled: true }, { value: "clay", label: "Clay" },
    ]} />);
    const trigger = screen.getByRole("combobox", { name: "Stock" });
    trigger.focus();
    fireEvent.keyDown(trigger, { key: "c" });
    expect(trigger.getAttribute("aria-activedescendant")).toBe(screen.getByRole("option", { name: "Clay" }).id);
    fireEvent.keyDown(trigger, { key: "Escape" });
    expect(trigger).toHaveFocus();
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    fireEvent.click(trigger);
    fireEvent.pointerDown(document.body);
    expect(trigger).toHaveAttribute("aria-expanded", "false");
    expect(choose).not.toHaveBeenCalled();
  });
  it("keeps the switch opt-out, checkbox and native radio group independent", () => {
    render(<ChoiceGroup label="Sample">
      <Choice kind="switch" label="Analytics" /><Choice label="Keep paper" />
      <Choice kind="radio" name="side" label="Left" defaultChecked /><Choice kind="radio" name="side" label="Right" />
    </ChoiceGroup>);
    const preference = screen.getByRole("switch", { name: "Analytics" });
    expect(preference).not.toBeChecked();
    fireEvent.click(preference);
    fireEvent.click(screen.getByRole("radio", { name: "Right" }));
    expect(preference).toBeChecked();
    expect(screen.getByRole("radio", { name: "Right" })).toBeChecked();
    expect(screen.getByRole("radio", { name: "Left" })).not.toBeChecked();
    expect(screen.getByRole("checkbox")).not.toBeChecked();
  });

  it("reports numeric range updates and persistent feedback", () => {
    function Gauge() {
      const [count, setCount] = useState(3);
      return <><Range label="Editions" value={count} min={1} max={9} onChange={setCount} />
        <Feedback tone="success">{count} editions in the sample.</Feedback></>;
    }
    render(<Gauge />);
    fireEvent.change(screen.getByRole("slider"), { target: { value: "5" } });
    expect(screen.getByText("5 editions in the sample.")).toHaveAttribute("role", "status");
  });

  it("moves tab focus and selection together and keeps disclosure native", () => {
    render(<><Tabs label="Stock" entries={[{ label: "Paper", content: "Paper notes" }, { label: "Cloth", content: "Cloth notes" }]} />
      <Accordion title="Notes">Construction notes</Accordion></>);
    const first = screen.getByRole("tab", { name: "Paper" });
    fireEvent.keyDown(first, { key: "ArrowRight" });
    const last = screen.getByRole("tab", { name: "Cloth" });
    expect(last).toHaveFocus();
    expect(last).toHaveAttribute("aria-selected", "true");
    expect(screen.getByRole("tabpanel")).toHaveTextContent("Cloth notes");
    const summary = screen.getByText("Notes");
    fireEvent.click(summary);
    expect(summary.closest("details")).toHaveAttribute("open");
  });
});

it("uses native disclosure semantics when the Popover API is unavailable", () => {
  const descriptor = Object.getOwnPropertyDescriptor(HTMLElement.prototype, "showPopover");
  Object.defineProperty(HTMLElement.prototype, "showPopover", { configurable: true, value: undefined });
  try {
    render(<Popover label="Sample actions"><button>Sample action</button></Popover>);
    const trigger = screen.getByText("Sample actions");
    const details = trigger.closest("details");
    expect(details).not.toBeNull();
    expect(details).not.toHaveAttribute("open");
    fireEvent.click(trigger);
    expect(details).toHaveAttribute("open");
    expect(screen.getByRole("button", { name: "Sample action" })).toBeVisible();
  } finally {
    if (descriptor) Object.defineProperty(HTMLElement.prototype, "showPopover", descriptor);
    else Reflect.deleteProperty(HTMLElement.prototype, "showPopover");
  }
});
