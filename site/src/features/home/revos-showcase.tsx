'use client';

import {useState} from 'react';
import {
  Badge, Button, Card, DataTable, EmptyState, Icon, Link, MessageCopyButton, Select, Sheet, SheetBody,
  SheetClose, SheetDescription, SheetFooter, SheetHeader, SheetTitle, TextField,
  createDataTableColumnHelper,
} from '@revido/kit';
import {ArrowUpRight} from 'lucide-react';
import {AssistantMark} from '../brand/assistant-mark';
import {RevidoMark} from '../brand/revido-mark';
import {kitStarterUrl, projectsAgentPrompt} from './agent-start';
import styles from './home-sections.module.css';

const stages = {
  active: {label: 'In progress', tone: 'info'},
  review: {label: 'In review', tone: 'warning'},
  ready: {label: 'Ready', tone: 'success'},
} as const;

type ProjectStage = keyof typeof stages;
type Project = {id: string; name: string; stage: ProjectStage; next: string};

const initialProjects: Project[] = [
  {id: 'onboarding', name: 'Client onboarding', stage: 'active', next: 'Confirm the kickoff agenda and assign the first milestone.'},
  {id: 'billing', name: 'Billing handoff', stage: 'review', next: 'Review the final invoice before sending it to the client.'},
  {id: 'delivery', name: 'Delivery checklist', stage: 'ready', next: 'Share the completed checklist with the project team.'},
];

const stageOptions = (Object.keys(stages) as ProjectStage[]).map(id => ({id, label: stages[id].label}));
const column = createDataTableColumnHelper<Project>();
const columns = column.columns([
  column.accessor('name', {header: 'Project', enableSorting: true}),
  column.accessor('stage', {
    header: 'Status',
    cell: ({getValue}) => <Badge tone={stages[getValue()].tone} variant="soft" size="sm">{stages[getValue()].label}</Badge>,
  }),
]);

export function RevosShowcase() {
  const [projects, setProjects] = useState(initialProjects);
  const [selected, setSelected] = useState<Project | null>(null);

  return <section className={styles.showcase} id="revos" aria-labelledby="revos-title" data-landing-hero>
    <div className={`${styles.inner} ${styles.showcaseContent}`}>
      <header className={styles.showcaseIntro}>
        <Badge tone="warning" variant="soft">Public beta</Badge>
        <h1 id="revos-title">Build a real React workflow.</h1>
        <p>Try the projects table and edit drawer from RevOS, built with Revido Kit.</p>
      </header>

      <div className={`site-grid ${styles.showcaseStage}`}>
        <Card className={styles.revosWindow} padding="none">
          <header className={styles.windowHeader}>
            <Link href="https://revido.co/en/ai-os" variant="subtle" underline={false} aria-label="About RevOS">
              <RevidoMark size={22} /> RevOS
            </Link>
            <Badge variant="soft" tone="neutral" size="sm">Sample data</Badge>
          </header>
          <div className={styles.windowBody}>
            <div className={styles.windowTitle}>
              <h2>Project delivery</h2>
              <p>Select a project to edit it.</p>
            </div>
            <DataTable aria-label="RevOS sample projects" data={projects} columns={columns} emptyState={<EmptyState density="compact" icon="inbox" title="No projects yet" description="Create one to follow its delivery." />} onRowAction={setSelected} hidePagination />
          </div>
        </Card>
      </div>

      <div className={styles.showcaseActions}>
        <div className={styles.showcaseLinks}>
          <Button href={kitStarterUrl} shape="control">Get the Next.js starter <Icon as={ArrowUpRight} size="sm" /></Button>
          <Link href="/docs" variant="subtle">Read the quickstart</Link>
        </div>
        <Card className={styles.agentPrompt} padding="sm">
          <div className={styles.agentPromptHeader}>
            <span><AssistantMark size="sm" /> Prompt for your coding agent</span>
            <MessageCopyButton text={projectsAgentPrompt} label="Copy RevOS agent prompt" />
          </div>
          <p>{projectsAgentPrompt}</p>
        </Card>
      </div>
    </div>
    {selected && <Sheet isOpen onOpenChange={open => {if (!open) setSelected(null);}}>
      {({close}) => <form className="contents" onSubmit={event => {
        event.preventDefault();
        const data = new FormData(event.currentTarget);
        const name = String(data.get('name') ?? '').trim();
        if (!name) return;
        const stage = stageOptions.find(option => option.id === data.get('stage'))?.id ?? selected.stage;
        const updated = {...selected, name, stage, next: String(data.get('next') ?? '').trim()};
        setProjects(current => current.map(project => project.id === updated.id ? updated : project));
        close();
      }}>
        <SheetHeader>
          <SheetTitle>Edit project</SheetTitle>
          <SheetDescription>Changes update the sample table until you reload.</SheetDescription>
        </SheetHeader>
        <SheetBody>
          <TextField name="name" label="Project name" defaultValue={selected.name} isRequired autoFocus />
          <Select name="stage" label="Status" items={stageOptions} defaultSelectedKey={selected.stage} isRequired />
          <TextField name="next" label="Next step" defaultValue={selected.next} />
        </SheetBody>
        <SheetFooter>
          <SheetClose />
          <Button type="submit">Save changes</Button>
        </SheetFooter>
      </form>}
    </Sheet>}
  </section>;
}
