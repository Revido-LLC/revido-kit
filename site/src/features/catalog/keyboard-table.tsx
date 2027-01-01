import {Card, Kbd, Table, TableBody, TableCell, TableHead, TableHeader, TableRow} from '@revido/kit';
import {keyboardRows} from './component-doc-helpers';
import {RegistryText} from './registry-text';

/** What each key does, and under it what else there is to know about using the component without a mouse. */
export function KeyboardTable({notes}: {notes: readonly string[]}) {
  const rows = keyboardRows(notes);
  const keyed = rows.filter(row => row.keys);
  const loose = rows.filter(row => !row.keys);
  return <>
    {keyed.length > 0 ? <Card><Table aria-labelledby="keyboard-heading">
      <TableHeader><TableRow><TableHead scope="col">Key</TableHead><TableHead scope="col">What it does</TableHead></TableRow></TableHeader>
      <TableBody>{keyed.map((row, index) => <TableRow key={index}>
        <TableCell><span className="keyboard-keys">{row.keys!.map((part, at) => 'key' in part ? <Kbd key={at}>{part.key}</Kbd> : <span key={at}>{part.text}</span>)}</span></TableCell>
        <TableCell><RegistryText>{row.action}</RegistryText></TableCell>
      </TableRow>)}</TableBody>
    </Table></Card> : null}
    {loose.length > 0 ? <ul className="keyboard-notes">{loose.map(row => <li key={row.action}><RegistryText>{row.action}</RegistryText></li>)}</ul> : null}
  </>;
}
