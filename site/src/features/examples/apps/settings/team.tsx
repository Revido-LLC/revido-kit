'use client';

import {useState} from 'react';
import {
  Avatar, Badge, Button, Card, CardAction, CardDescription, CardHeader, CardTitle, Dialog, DialogBody, DialogClose, DialogDescription, DialogFooter, DialogHeader, DialogTitle, Icon, Select, TextField, useConfirm, toast,
} from '@revido/kit';
import {UserPlus, X} from 'lucide-react';
import {ROLES, type Member} from './data';

const TOASTS = {toasterId: 'settings'};

export function Team({members, seats, onChange}: {members: readonly Member[]; seats: number; onChange: (members: Member[]) => void}) {
  const [inviting, setInviting] = useState(false);
  const confirm = useConfirm();
  const full = members.length >= seats;
  async function remove(member: Member) {
    if (!member.invited && !await confirm({title: `Remove ${member.name}?`, description: 'They lose access at once. Their firings stay.', confirmLabel: 'Remove', danger: true})) return;
    onChange(members.filter(({id}) => id !== member.id));
    toast(member.invited ? 'Invitation taken back' : `${member.name} removed`, {...TOASTS, action: {label: 'Undo', onClick: () => onChange([...members])}});
  }
  return <Card>
    <CardHeader><CardTitle><h2>Team</h2></CardTitle><CardDescription>{members.length} of {seats} places in use</CardDescription><CardAction><Button size="sm" disabled={full} disabledReason="Your plan is full. Choose a larger one first." onPress={() => setInviting(true)}><Icon as={UserPlus} size="sm" />Invite</Button></CardAction></CardHeader>
    <ul className="flex flex-col">{members.map(member => <li key={member.id} className="flex items-center gap-3 border-t border-border-subtle px-4 py-3">
      <Avatar size="xl" name={member.name} isDecorative />
      <div className="flex min-w-0 flex-1 flex-col"><span className="flex items-center gap-2"><span className="truncate font-medium">{member.name}</span>{member.invited && <Badge size="sm">Invited</Badge>}</span><span className="truncate text-foreground-secondary">{member.email}</span></div>
      <Select className="w-(--size-step-28)" aria-label={`Role of ${member.name}`} items={ROLES} selectedKey={member.role} isDisabled={member.role === 'owner'} onSelectionChange={role => onChange(members.map(item => item.id === member.id ? {...item, role: String(role)} : item))} />
      <Button variant="quiet" size="icon" aria-label={`Remove ${member.name}`} disabled={member.role === 'owner'} onPress={() => void remove(member)}><Icon as={X} /></Button>
    </li>)}</ul>
    {inviting && <InviteDialog taken={members.map(({name, email}) => member => member === name || member === email)} onClose={() => setInviting(false)} onInvite={(email, role) => {onChange([...members, {id: email, name: email, email: 'Invited just now', role, invited: true}]); setInviting(false); toast.success(`Invitation sent to ${email}`, TOASTS);}} />}
  </Card>;
}

function InviteDialog({taken, onInvite, onClose}: {taken: readonly ((email: string) => boolean)[]; onInvite: (email: string, role: string) => void; onClose: () => void}) {
  const [email, setEmail] = useState('');
  const [tried, setTried] = useState(false);
  const problem = !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? 'An email address looks like name@example.com.' : taken.some(is => is(email)) ? 'This person is already in the team.' : undefined;
  return <Dialog isOpen size="sm" onOpenChange={open => {if (!open) onClose();}}>
    <form className="contents" noValidate onSubmit={event => {event.preventDefault(); setTried(true); if (!problem) onInvite(email, String(new FormData(event.currentTarget).get('role')));}}>
      <DialogHeader><DialogTitle>Invite somebody</DialogTitle><DialogDescription>They get an email with a link. It works for 7 days.</DialogDescription></DialogHeader>
      <DialogBody><div className="flex flex-col gap-4">
        <TextField label="Email" type="email" autoFocus value={email} onChange={setEmail} isInvalid={tried && Boolean(problem)} errorMessage={problem} />
        <Select label="Role" name="role" items={ROLES.slice(1)} defaultSelectedKey="teacher" />
      </div></DialogBody>
      <DialogFooter><DialogClose>Cancel</DialogClose><Button type="submit">Send invitation</Button></DialogFooter>
    </form>
  </Dialog>;
}
