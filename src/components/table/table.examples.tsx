import { defineExamples } from "../../lib/examples";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "./table";

const sample = () => <Table><TableHeader><TableRow><TableHead>Name</TableHead><TableHead>Status</TableHead></TableRow></TableHeader><TableBody><TableRow><TableCell>Review</TableCell><TableCell>Open</TableCell></TableRow></TableBody></Table>;

export const { meta, examples } = defineExamples({
  component: "Table",
  keyboard: ["The table uses normal reading order; Tab reaches any links or controls inside its cells."],
  subcomponents: ["TableHeader", "TableBody", "TableFooter", "TableRow", "TableHead", "TableCell"],
  category: "data-display",
  status: "stable",
  description: "A plain semantic table with the same compact header and page-surface rows as DataTable and DataGrid.",
  whenToUse: ["Displaying a small static table without sorting or selection."],
  whenNotToUse: ["Sorting, selection, pagination or editable cells: use DataTable or DataGrid."],
  tokens: ["background", "background-sunken", "background-hover", "background-selected"],
  related: ["DataTable", "DataGrid"],
  preview: sample,
}, [{ name: "Numeric columns",
description: "Right-align numeric columns with align=\"end\" on both the heading and the cells; digits use tabular figures so they line up.", render: () => <Table><TableHeader><TableRow><TableHead>Item</TableHead><TableHead align="end">Qty</TableHead><TableHead align="end">Total</TableHead></TableRow></TableHeader><TableBody><TableRow><TableCell>Parcel</TableCell><TableCell align="end">2</TableCell><TableCell align="end">12,50</TableCell></TableRow></TableBody></Table>, code: '<TableHead align="end">Total</TableHead>\n<TableCell align="end">12,50</TableCell>' }, { name: "Simple table",
description: "Shows simple table with Table. Use it for displaying a small static table without sorting or selection.", render: sample, code: '<Table><TableHeader><TableRow><TableHead>Name</TableHead></TableRow></TableHeader><TableBody><TableRow><TableCell>Review</TableCell></TableRow></TableBody></Table>' }]);
