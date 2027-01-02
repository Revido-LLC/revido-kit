import { defineExamples } from "../../lib/examples";
import { Avatar } from "../avatar/avatar";
import { Badge } from "../badge/badge";
import { Button } from "../button/button";
import { Card, CardAction, CardDescription, CardHeader, CardTitle } from "../card/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow, TableTitle } from "./table";

const sample = () => <Table><TableHeader><TableRow><TableHead>Name</TableHead><TableHead>Status</TableHead></TableRow></TableHeader><TableBody><TableRow><TableCell>Review</TableCell><TableCell>Open</TableCell></TableRow></TableBody></Table>;

/** One tree that shows all of them. */
const TABLE_FOOTER_SAMPLE = `<Table aria-label="Hours">
  <TableHeader><TableRow><TableHead>Task</TableHead><TableHead>Hours</TableHead></TableRow></TableHeader>
  <TableBody><TableRow><TableCell><TableTitle detail="Website redesign">Design</TableTitle></TableCell><TableCell>12</TableCell></TableRow></TableBody>
  <TableFooter><TableRow><TableCell>Total</TableCell><TableCell>12</TableCell></TableRow></TableFooter>
</Table>`;

export const { meta, examples } = defineExamples({
  component: "Table",
  samples: {
    TableFooter: TABLE_FOOTER_SAMPLE,
    TableTitle: TABLE_FOOTER_SAMPLE,
  },
  keyboard: ["The table uses normal reading order; Tab reaches any links or controls inside its cells."],
  subcomponents: ["TableHeader", "TableBody", "TableFooter", "TableRow", "TableHead", "TableCell", "TableTitle"],
  category: "data-display",
  status: "stable",
  description: "A plain semantic table with the same light header band and rows as DataTable and DataGrid.",
  whenToUse: ["Displaying a small static table without sorting or selection."],
  whenNotToUse: ["Sorting, selection, pagination or editable cells: use DataTable or DataGrid."],
  tokens: ["background-raised", "background-input-subtle", "border-subtle", "background-hover", "background-selected"],
  related: ["DataTable", "DataGrid"],
  preview: sample,
}, [{ name: "In a card, with two lines per row",
description: "Put the table straight into a Card under its CardHeader: the card is the frame, a Badge in the title shows the count, and TableTitle gives the first cell a second line and an avatar.", render: () => <Card className="w-full max-w-xl"><CardHeader><CardTitle>Team members <Badge size="sm">2</Badge></CardTitle><CardDescription>People with access to this project.</CardDescription><CardAction><Button variant="outline" size="sm">Export</Button><Button size="sm">Invite</Button></CardAction></CardHeader><Table><TableHeader><TableRow><TableHead>Name</TableHead><TableHead>Role</TableHead></TableRow></TableHeader><TableBody>{[["Sam Lee", "sam@willow.example", "Designer"], ["Ana Costa", "ana@willow.example", "Project lead"]].map(([name, email, role]) => <TableRow key={email}><TableCell><TableTitle leading={<Avatar name={name} isDecorative />} detail={email}>{name}</TableTitle></TableCell><TableCell>{role}</TableCell></TableRow>)}</TableBody></Table></Card>, code: `<Card>
  <CardHeader>
    <CardTitle>Team members <Badge size="sm">2</Badge></CardTitle>
    <CardDescription>People with access to this project.</CardDescription>
    <CardAction><Button variant="outline" size="sm">Export</Button><Button size="sm">Invite</Button></CardAction>
  </CardHeader>
  <Table>
    <TableHeader><TableRow><TableHead>Name</TableHead><TableHead>Role</TableHead></TableRow></TableHeader>
    <TableBody>
      <TableRow>
        <TableCell><TableTitle leading={<Avatar name="Sam Lee" isDecorative />} detail="sam@willow.example">Sam Lee</TableTitle></TableCell>
        <TableCell>Designer</TableCell>
      </TableRow>
    </TableBody>
  </Table>
</Card>` }, { name: "Numeric columns",
description: "Right-align numeric columns with align=\"end\" on both the heading and the cells; digits use tabular figures so they line up.", render: () => <Table><TableHeader><TableRow><TableHead>Item</TableHead><TableHead align="end">Qty</TableHead><TableHead align="end">Total</TableHead></TableRow></TableHeader><TableBody><TableRow><TableCell>Parcel</TableCell><TableCell align="end">2</TableCell><TableCell align="end">12,50</TableCell></TableRow></TableBody></Table>, code: '<TableHead align="end">Total</TableHead>\n<TableCell align="end">12,50</TableCell>' }, { name: "Simple table",
description: "Shows simple table with Table. Use it for displaying a small static table without sorting or selection.", render: sample, code: '<Table><TableHeader><TableRow><TableHead>Name</TableHead></TableRow></TableHeader><TableBody><TableRow><TableCell>Review</TableCell></TableRow></TableBody></Table>' }]);
