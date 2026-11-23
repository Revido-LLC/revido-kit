'use client';

import {useState} from 'react';
import {
  Badge, Button, Card, DataTable, Icon, Sheet, SheetBody, SheetClose,
  SheetDescription, SheetFooter, SheetHeader, SheetTitle, createDataTableColumnHelper,
} from '@revido-llc/kit';
import {ArrowUpRight} from 'lucide-react';
import {RevidoMark} from '../brand/revido-mark';
import styles from './home-sections.module.css';

const stages = {
  active: {label: 'In progress', tone: 'info'},
  review: {label: 'In review', tone: 'warning'},
  ready: {label: 'Ready', tone: 'success'},
} as const;

type Project = {id: string; name: string; stage: keyof typeof stages; next: string};

const projects: Project[] = [
  {id: 'onboarding', name: 'Client onboarding', stage: 'active', next: 'Confirm the kickoff agenda and assign the first milestone.'},
  {id: 'billing', name: 'Billing handoff', stage: 'review', next: 'Review the final invoice before sending it to the client.'},
  {id: 'delivery', name: 'Delivery checklist', stage: 'ready', next: 'Share the completed checklist with the project team.'},
];

const column = createDataTableColumnHelper<Project>();
const columns = column.columns([
  column.accessor('name', {header: 'Project', enableSorting: true}),
  column.accessor('stage', {
    header: 'Status',
    cell: ({getValue}) => <Badge tone={stages[getValue()].tone} variant="soft" size="sm">{stages[getValue()].label}</Badge>,
  }),
]);

export function RevosShowcase() {
  const [selected, setSelected] = useState<Project | null>(null);

  return <section className={styles.showcase} id="revos" aria-labelledby="revos-title">
    <div className={styles.inner}>
      <div className={styles.showcaseContent}>
        <div className={styles.intro}>
          <h2 id="revos-title">RevOS</h2>
          <p>Revido built its own operations workspace with Kit. It brings project delivery, client work, and invoicing into one place.</p>
          <p>Open a project in the demo to see how a Kit table and drawer work together.</p>
          <Button href="https://revido.co/en/ai-os" variant="outline" shape="control">See Revido’s AI OS <Icon as={ArrowUpRight} size="sm" /></Button>
        </div>
        <div className={styles.showcaseStage}>
          <Card className={styles.revosWindow} padding="none">
            <header className={styles.windowHeader}>
              <span><RevidoMark size={22} /> RevOS</span>
              <Badge variant="soft" tone="neutral" size="sm">Sample data</Badge>
            </header>
            <div className={styles.windowBody}>
              <h3>Project delivery</h3>
              <DataTable aria-label="RevOS sample projects" data={projects} columns={columns} onRowAction={setSelected} hidePagination />
            </div>
          </Card>
        </div>
      </div>
    </div>
    {selected && <Sheet isOpen onOpenChange={open => {if (!open) setSelected(null);}}>
      <SheetHeader>
        <SheetTitle>{selected.name}</SheetTitle>
        <SheetDescription>RevOS sample project</SheetDescription>
      </SheetHeader>
      <SheetBody>
        <dl className="flex flex-col gap-4 text-body">
          <div className="flex flex-col items-start gap-1">
            <dt className="text-foreground-secondary">Status</dt>
            <dd><Badge tone={stages[selected.stage].tone} variant="soft">{stages[selected.stage].label}</Badge></dd>
          </div>
          <div className="flex flex-col gap-1">
            <dt className="text-foreground-secondary">Next step</dt>
            <dd>{selected.next}</dd>
          </div>
        </dl>
      </SheetBody>
      <SheetFooter><SheetClose /></SheetFooter>
    </Sheet>}
  </section>;
}
