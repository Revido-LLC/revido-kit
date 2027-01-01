'use client';

import {useState} from 'react';
import {Button, Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle, WeeklyHoursEditor, weeklyHoursProblems, type WeeklyHours} from '@revido/kit';

const START: WeeklyHours[] = [
  {weekday: 1, start: '09:00', end: '12:30'}, {weekday: 1, start: '13:30', end: '17:00'}, {weekday: 2, start: '09:00', end: '17:00'}, {weekday: 3, start: '09:00', end: '17:00'},
  {weekday: 4, start: '09:00', end: '17:00'}, {weekday: 5, start: '09:00', end: '15:00'},
];

export default function Hours() {
  const [hours, setHours] = useState<WeeklyHours[]>(START);
  const [saved, setSaved] = useState<WeeklyHours[]>(START);
  return <Card>
    <CardHeader><CardTitle size="large"><h3>Opening hours</h3></CardTitle><CardDescription>When can people book a visit at Willow?</CardDescription>
      <CardAction><Button size="sm" disabled={hours === saved || weeklyHoursProblems(hours).length > 0} onPress={() => setSaved(hours)}>Save hours</Button></CardAction></CardHeader>
    <CardContent><WeeklyHoursEditor aria-label="Opening hours" hourCycle={24} firstDayOfWeek="mon" value={hours} onChange={setHours} /></CardContent>
  </Card>;
}
