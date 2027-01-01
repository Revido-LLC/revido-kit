/**
 * One run of the Kit's own tools on one file. Nothing here is made up: agent-sample.test.ts runs `revido check` and
 * `revido upgrade` on DRAFT and compares every message, line, score and repair with what this file says.
 */
export const FILE = 'src/invoices.tsx';

/** What an agent wrote first. */
export const DRAFT = `import {useState} from 'react';
import {Button, Card, DataTable, SearchField, Tooltip} from '@revido/kit';
import {Download} from 'lucide-react';
import {columns, download, type Invoice} from './invoice';

export function Invoices({invoices}: {invoices: Invoice[]}) {
  const [query, setQuery] = useState('');
  const found = invoices.filter(({customer}) =>
    customer.toLowerCase().includes(query.trim().toLowerCase()));

  return (
    <Card padding="none">
      <div className="flex items-center justify-between gap-3 p-4">
        <SearchField placeholder="Search customers" value={query} onChange={setQuery} />
        <Tooltip content="Download invoices">
          <Button size="icon" className="rounded-full" onPress={() => download(found)}>
            <Download className="size-4" />
          </Button>
        </Tooltip>
      </div>
      <DataTable aria-label="Invoices" data={found} columns={columns} columnAlign={{amount: 'end'}} />
    </Card>
  );
}
`;

/** The same file after `revido upgrade` and the two repairs that needed words. It is `sample/invoices.tsx`, the screen that runs on the page. */
export const REPAIRED = `import {useState} from 'react';
import {Button, Card, DataTable, SearchField, Tooltip, Icon, EmptyState} from '@revido/kit';
import {Download} from 'lucide-react';
import {columns, download, type Invoice} from './invoice';

export function Invoices({invoices}: {invoices: Invoice[]}) {
  const [query, setQuery] = useState('');
  const found = invoices.filter(({customer}) =>
    customer.toLowerCase().includes(query.trim().toLowerCase()));

  return (
    <Card padding="none">
      <div className="flex items-center justify-between gap-3 p-4">
        <SearchField aria-label="Search customers" placeholder="Search customers" value={query} onChange={setQuery} />
        <Tooltip content="Download invoices">
          <Button size="icon" shape="pill" onPress={() => download(found)} aria-label="Download invoices">
            <Icon as={Download} size="md" tone="inherit" />
          </Button>
        </Tooltip>
      </div>
      <DataTable aria-label="Invoices" data={found} columns={columns} columnAlign={{amount: 'end'}}
        emptyState={<EmptyState density="compact" icon="inbox" title="No invoices found" description="Try another customer." />} />
    </Card>
  );
}
`;

export const SCORES = {draft: 42, upgraded: 71, repaired: 100};
/** How many mistakes the command repairs, and how many it leaves for the agent. */
export const PLACES = {upgrade: 3, agent: 2};
export const UPGRADE_OUTPUT = [
  `Repaired ${PLACES.upgrade} places in 1 file(s): missing-name 1, restyle 1, own-icon-size 1.`,
  `Left for you: ${PLACES.agent} places that need words or a choice: missing-name 1, missing-empty-state 1.`,
];

export interface Finding {line: number; rule: string; message: string}
export const FINDINGS: Finding[] = [
  {line: 14, rule: 'missing-name', message: 'No name: `SearchField` has nothing a screen reader can say. A placeholder is gone as soon as people type. Add `label`, or `aria-label` with the same words.'},
  {line: 16, rule: 'missing-name', message: 'No name: `Button` has nothing a screen reader can say. A tooltip only describes it. Add `aria-label="Download invoices"`.'},
  {line: 16, rule: 'restyle', message: "`Button` owns shape: rounded-full. Use shape=\"pill\". Placement classes (width, position, order) are fine; space with the parent's `gap-*`. If no prop fits, keep it with `// eslint-disable-next-line revido-kit/no-kit-restyle -- reason`."},
  {line: 17, rule: 'own-icon-size', message: "Own icon size: 'size-4' gives a Lucide icon a size. Use `<Icon as={Download} size=\"md\" />` (xs 12, sm 14, md 16, lg 20, xl 24px); in a Kit component leave the size out."},
  {line: 21, rule: 'missing-empty-state', message: 'No empty state: `DataTable` says only "No rows" when there are no rows. Say what belongs here and how to add it: `emptyState={<EmptyState density="compact" icon="inbox" title="No invoices yet" description="Create one to get paid." />}`.'},
];

/** Who changed which line of REPAIRED. */
export const REPAIRS: {line: number; by: 'upgrade' | 'agent'}[] = [
  {line: 14, by: 'agent'}, {line: 16, by: 'upgrade'}, {line: 17, by: 'upgrade'}, {line: 21, by: 'agent'}, {line: 22, by: 'agent'},
];

export const FIRST_PROMPT = `Build an invoices page with Revido Kit (@revido/kit).

If the Kit is not set up here yet, install it and run: npx @revido/kit init --yes
Read https://kit.revido.co/llms.txt first. Before you use a component, read its docs, for example: npx @revido/kit docs DataTable

The page has a search field, a table with customer, due date, status and amount, and a button that downloads the list. Use sample data for now.

When it works, run npx @revido/kit check and fix every finding. Then open the page at phone and desktop width, in light and dark, and try it with only the keyboard.`;
