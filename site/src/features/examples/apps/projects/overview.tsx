'use client';

import {BarChart, Card, CardContent, CardHeader, CardTitle, ListRow, ListView, Meter, StatCard} from '@revido/kit';
import {LANES, PROJECTS, WEEKS, type Task} from './data';

const TONES = {todo: 'neutral', doing: 'warning', review: 'info', done: 'success'} as const;

/** The state of every project, counted from the tasks themselves. */
export function Overview({tasks, onOpen}: {tasks: readonly Task[]; onOpen: (id: string) => void}) {
  const urgent = tasks.filter(task => task.lane !== 'done' && (task.priority === 'urgent' || task.priority === 'high'));
  const points = (lane?: string) => tasks.filter(task => !lane || task.lane === lane).reduce((sum, task) => sum + task.points, 0);
  return <div className="flex flex-col gap-4">
    <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
      <StatCard label="Open tasks" value={tasks.filter(task => task.lane !== 'done').length} detail={`${tasks.length} in total`} />
      <StatCard label="In review" value={tasks.filter(task => task.lane === 'review').length} detail="Waiting for a second look" />
      <StatCard label="Points done" value={points('done')} detail={`of ${points()} planned`} />
      <StatCard label="Needs attention" value={urgent.length} detail="Urgent or high" />
    </div>
    <div className="grid grid-cols-1 gap-4 xl:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
      <Card><CardHeader><CardTitle><h2>Points finished per week</h2></CardTitle></CardHeader><CardContent><BarChart title="Points finished per week" data={WEEKS.map(([label, value]) => ({label, value}))} /></CardContent></Card>
      <Card>
        <CardHeader><CardTitle><h2>Needs attention</h2></CardTitle></CardHeader>
        <ListView divided aria-label="Needs attention" selectionMode="none" onAction={key => onOpen(String(key))} renderEmptyState={() => <p className="p-4 text-foreground-secondary">Nothing is urgent.</p>}>
          {urgent.map(task => <ListRow key={task.id} id={task.id} textValue={task.title} leading={{kind: 'priority', level: task.priority}} title={task.title} subtitle={`${task.project} · ${task.who}`} />)}
        </ListView>
      </Card>
    </div>
    <Card>
      <CardHeader><CardTitle><h2>Projects</h2></CardTitle></CardHeader>
      <CardContent><div className="grid grid-cols-1 gap-x-8 gap-y-6 md:grid-cols-2">
        {PROJECTS.map(project => {
          const own = tasks.filter(task => task.project === project);
          const done = own.filter(task => task.lane === 'done').length;
          return <Meter key={project} label={project} value={done} max={Math.max(own.length, 1)} valueText={`${done} of ${own.length} done`} showLegend={false}
            segments={[...LANES].reverse().map(lane => ({id: lane.id, label: lane.name, value: own.filter(task => task.lane === lane.id).length, tone: TONES[lane.id]})).filter(part => part.value > 0 && part.id !== 'todo')} />;
        })}
      </div></CardContent>
    </Card>
  </div>;
}
