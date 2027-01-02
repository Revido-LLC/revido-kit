'use client';

import {AlertDialog, Button, DescriptionList, DialogTrigger, PersonName, Radio, RadioGroup, Sheet, SheetBody, SheetClose, SheetDescription, SheetFooter, SheetHeader, SheetTitle} from '@revido/kit';
import {visitStatuses, type Visit, type VisitStatus} from './data';

/** What the front desk does with one visit. */
export function VisitSheet({visit, onStatus, onCancel, onPatient, onClose}: {visit: Visit; onStatus: (status: VisitStatus) => void; onCancel: () => void; onPatient: () => void; onClose: () => void}) {
  return <Sheet isOpen onOpenChange={open => {if (!open) onClose();}}>
    <SheetHeader><SheetTitle>Visit at {visit.time}</SheetTitle><SheetDescription>{visit.reason}</SheetDescription></SheetHeader>
    <SheetBody>
      <div className="flex flex-col gap-6">
        <div className="flex items-center justify-between gap-3"><PersonName name={visit.patient} size="lg" /><Button variant="outline" size="sm" onPress={onPatient}>Open file</Button></div>
        <DescriptionList items={[{term: 'Room', details: visit.room}, {term: 'Length', details: '30 minutes'}]} />
        <RadioGroup label="State" value={visit.status} onChange={status => onStatus(status as VisitStatus)}>
          {visitStatuses.values.map(status => <Radio key={status} value={status}>{visitStatuses.label(status)}</Radio>)}
        </RadioGroup>
      </div>
    </SheetBody>
    <SheetFooter>
      <DialogTrigger>
        <Button variant="danger">Cancel visit</Button>
        <AlertDialog title={`Cancel the visit of ${visit.patient}?`} description="The time becomes free again. The patient gets a message." confirmLabel="Cancel visit" cancelLabel="Keep it" danger onConfirm={onCancel} />
      </DialogTrigger>
      <SheetClose>Done</SheetClose>
    </SheetFooter>
  </Sheet>;
}
