'use client';

import {useMemo} from 'react';
import {Badge, DataTable, EmptyState, createDataTableColumnHelper} from '@revido/kit';
import {highlight} from './highlight';
import {splitSentence, type PropDoc} from './component-doc-helpers';
import {RegistryText} from './registry-text';

type PropRow = PropDoc & {id: string};

// A link carries visually hidden, absolutely positioned text. The cell must be positioned, or that text escapes the
// table's scroller and widens the whole page on a phone.
const helper = createDataTableColumnHelper<PropRow>();
const columns = ({defaults, descriptions}: {defaults: boolean; descriptions: boolean}) => helper.columns([
  helper.accessor('name', {header: 'Prop', enableSorting: false, cell: ({row}) => <span className="prop-name"><code>{row.original.name}</code>{row.original.required ? <Badge tone="info">Required</Badge> : null}{row.original.deprecated ? <Badge tone="warning">Deprecated</Badge> : null}</span>}),
  helper.accessor('type', {header: 'Type', enableSorting: false, cell: ({row}) => <PropType type={row.original.type ?? ''} />}),
  ...(defaults ? [helper.accessor('default', {header: 'Default', enableSorting: false, cell: ({row}) => defaultOf(row.original) ? <code className="prop-default">{defaultOf(row.original)}</code> : null})] : []),
  ...(descriptions ? [helper.accessor('description', {header: 'Description', enableSorting: false, cell: ({row}) => <PropDescription prop={row.original} />})] : []),
]);

const defaultOf = (prop: PropDoc) => prop.default == null ? '' : String(prop.default).replaceAll('`', '');

/** A type in color. A union of values breaks between the values, never inside one. */
function PropType({type}: {type: string}) {
  return <code className="prop-type">{highlight(type).map((token, index) => <span key={index} data-token={token.kind}>{token.text}</span>)}</code>;
}

function PropDescription({prop}: {prop: PropDoc}) {
  const notes = [
    prop.deprecated && prop.deprecated !== 'yes' ? prop.deprecated.replace(/^- /, '') : '',
    prop.description ?? '',
    prop.throws ? `Throws ${prop.throws}` : '',
  ].filter(Boolean);
  const fallback = defaultOf(prop);
  return <span className="prop-description relative block">
    <span className="prop-facts"><PropType type={prop.type ?? ''} />{fallback ? <span>Default <code className="prop-default">{fallback}</code></span> : null}</span>
    {notes.map(note => {
      // The first sentence says what the prop does; what follows is quieter, so a long table can be scanned.
      const {first, rest} = splitSentence(note);
      return <span key={note} className="block"><strong><RegistryText>{first}</RegistryText></strong>{rest ? <> <RegistryText>{rest}</RegistryText></> : null}</span>;
    })}
  </span>;
}

const WIDTHS = {name: {minWidth: '10rem'}, type: {minWidth: '9rem'}, default: {minWidth: '7rem'}} as const;

// Where the table becomes a list, the description starts with the type and the default (.prop-facts), so their own columns go.
const NARROW = {type: 'hidden', default: 'hidden'} as const;

/** The props of a component. A column that would be empty in every row is left out. */
export function PropsTable({label, rows}: {label: string; rows: readonly PropDoc[]}) {
  const hasDescriptions = rows.some(row => row.description);
  const shown = useMemo(() => columns({defaults: rows.some(row => row.default != null), descriptions: hasDescriptions}), [rows, hasDescriptions]);
  return <DataTable aria-label={label} className="props-table" data={rows.map(row => ({...row, id: row.name}))} columns={shown} columnWidths={WIDTHS} narrowColumns={hasDescriptions ? NARROW : undefined} hidePagination emptyState={<EmptyState density="inline" icon="inbox" title="This component has no props of its own" />} />;
}
