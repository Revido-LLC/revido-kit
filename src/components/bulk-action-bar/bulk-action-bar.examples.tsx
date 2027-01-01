"use client";

import { Archive, Download, Trash2 } from "lucide-react";
import { useState } from "react";
import { defineExamples } from "../../lib/examples";
import { Button } from "../button/button";
import { Checkbox } from "../checkbox/checkbox";
import { MenuItem } from "../menu/menu";
import { BulkActionBar } from "./bulk-action-bar";

const ROWS = ["Order 1001", "Order 1002", "Order 1003", "Order 1004"] as const;

function Selection() {
  const [selected, setSelected] = useState<string[]>(["Order 1001", "Order 1003"]);
  return (
    <div className="flex flex-col gap-2 pb-16">
      {ROWS.map((row) => (
        <Checkbox
          key={row}
          isSelected={selected.includes(row)}
          onChange={(on) => setSelected((current) => (on ? [...current, row] : current.filter((item) => item !== row)))}
        >
          {row}
        </Checkbox>
      ))}
      <BulkActionBar
        count={selected.length}
        onClear={() => setSelected([])}
        actions={
          <>
            <Button size="sm"><Archive />Archive</Button>
            <Button size="sm" variant="secondary"><Download />Export</Button>
          </>
        }
        overflowActions={<MenuItem><Trash2 />Delete</MenuItem>}
      />
    </div>
  );
}

export const { meta, examples } = defineExamples(
  {
    component: "BulkActionBar",
    samples: {
      BulkActionBar: `const [count, setCount] = useState(3);

<BulkActionBar count={count} onClear={() => setCount(0)} actions={<Button size="sm">Archive</Button>} />`,
    },
    category: "actions",
    status: "beta",
    description: "Floating bar for acting on selected rows: count, Clear, visible actions and a ⋯ overflow menu.",
    whenToUse: ["A list or table where rows can be selected and acted on together."],
    whenNotToUse: ["One row's actions — use a row Menu.", "Page-level primary actions — use PageHeader actions."],
    keyboard: ["Tab — move through Clear, the actions and the ⋯ menu", "Enter / Space — run the focused action"],
    tokens: ["background-raised", "border", "shadow-popover", "radius-card"],
    related: ["DataTable", "Pagination", "Menu"],
    preview: () => <Selection />,
    playground: () => <Selection />,
  },
  [
    {
      name: "With a selection",
      description: "Visible actions plus an overflow menu. Pass `useBulkActionBarInset()` as the scroll container's style so the last row stays visible.",
      render: () => <Selection />,
      code: `<div style={useBulkActionBarInset()}>…rows…</div>
<BulkActionBar count={selected.length} onClear={clear} actions={<Button size="sm">Archive</Button>} overflowActions={<MenuItem>Delete</MenuItem>} />`,
    },
  ],
);
