import {defineStatuses} from '@revido/kit';

export const ZONE = 'Europe/Amsterdam';
export const TODAY = '2026-10-14';
export const NOW = new Date('2026-10-14T08:50:00+02:00');

export const visitStatuses = defineStatuses({
  here: {label: 'Here', tone: 'success'},
  confirmed: {label: 'Confirmed', tone: 'info'},
  waiting: {label: 'Not confirmed', tone: 'warning'},
  missed: {label: 'Did not come', tone: 'danger'},
});
export type VisitStatus = 'here' | 'confirmed' | 'waiting' | 'missed';
export interface Visit {id: string; day: string; time: string; patient: string; reason: string; room: string; status: VisitStatus}
export const VISITS: Visit[] = [
  {id: 'v1', day: TODAY, time: '09:00', patient: 'Ines Carvalho', reason: 'Knee, second visit', room: 'Room 1', status: 'here'},
  {id: 'v2', day: TODAY, time: '09:30', patient: 'Oscar Lindqvist', reason: 'First visit, back pain', room: 'Room 2', status: 'here'},
  {id: 'v3', day: TODAY, time: '10:15', patient: 'Hana Mori', reason: 'Shoulder exercises', room: 'Room 1', status: 'confirmed'},
  {id: 'v4', day: TODAY, time: '11:00', patient: 'Daan Visser', reason: 'Running injury', room: 'Gym', status: 'confirmed'},
  {id: 'v5', day: TODAY, time: '13:30', patient: 'Leila Haddad', reason: 'Check after surgery', room: 'Room 1', status: 'waiting'},
  {id: 'v6', day: TODAY, time: '14:15', patient: 'Marco Bianchi', reason: 'Neck and posture', room: 'Room 2', status: 'confirmed'},
  {id: 'v7', day: '2026-10-15', time: '09:30', patient: 'Hana Mori', reason: 'Shoulder exercises', room: 'Gym', status: 'confirmed'},
  {id: 'v8', day: '2026-10-15', time: '11:00', patient: 'Oscar Lindqvist', reason: 'Back pain', room: 'Room 2', status: 'waiting'},
  {id: 'v9', day: '2026-10-16', time: '10:00', patient: 'Ines Carvalho', reason: 'Knee, third visit', room: 'Room 1', status: 'confirmed'},
];

export interface Patient {id: string; name: string; born: string; phone: string; doctor: string; since: string; note: string; history: {id: string; at: string; text: string}[]}
export const PATIENTS: Patient[] = [
  {id: 'ines', name: 'Ines Carvalho', born: '1988-04-12', phone: '+31 20 555 0110', doctor: 'Dr. Mulder', since: '2026', note: 'Plays football twice a week. Wants to be back in the team by December.', history: [{id: '2', at: '2026-10-01T09:30:00+02:00', text: 'First visit: knee hurts on stairs'}, {id: '1', at: '2026-09-28T14:05:00+02:00', text: 'Letter from Dr. Mulder received'}]},
  {id: 'oscar', name: 'Oscar Lindqvist', born: '1979-11-03', phone: '+31 20 555 0121', doctor: 'Dr. Aydin', since: '2026', note: '', history: [{id: '1', at: '2026-10-09T10:20:00+02:00', text: 'Signed up online'}]},
  {id: 'hana', name: 'Hana Mori', born: '1994-02-20', phone: '+31 20 555 0132', doctor: 'Dr. Mulder', since: '2025', note: 'Can lift the arm to 120 degrees. Next goal: 150.', history: [{id: '3', at: '2026-10-07T10:15:00+02:00', text: 'Shoulder exercises, 5 of 8'}, {id: '2', at: '2026-09-30T10:15:00+02:00', text: 'Shoulder exercises, 4 of 8'}, {id: '1', at: '2025-12-02T09:00:00+01:00', text: 'First visit'}]},
  {id: 'daan', name: 'Daan Visser', born: '2001-07-30', phone: '+31 20 555 0143', doctor: 'Dr. Aydin', since: '2024', note: 'Training for a half marathon.', history: [{id: '1', at: '2026-10-05T16:00:00+02:00', text: 'Called about pain in the heel'}]},
  {id: 'leila', name: 'Leila Haddad', born: '1966-09-08', phone: '+31 20 555 0154', doctor: 'Dr. Mulder', since: '2023', note: 'Prefers a room on the ground floor.', history: [{id: '1', at: '2026-09-22T11:00:00+02:00', text: 'Surgery on the left hip'}]},
  {id: 'marco', name: 'Marco Bianchi', born: '1985-01-17', phone: '+31 20 555 0165', doctor: 'Dr. Aydin', since: '2025', note: '', history: [{id: '1', at: '2026-10-02T13:30:00+02:00', text: 'Neck exercises by email'}]},
];
