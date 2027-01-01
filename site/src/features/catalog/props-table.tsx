'use client';

import {DataTable, EmptyState, createDataTableColumnHelper} from '@revido/kit';
import {RegistryText} from './registry-text';

export type ComponentPropRow = {id:string; name:string; type:string; defaultValue:string; description:string};

// A link carries visually hidden, absolutely positioned text. The cell must be positioned, or that text escapes the
// table's scroller and widens the whole page on a phone.
const helper = createDataTableColumnHelper<ComponentPropRow>();
const columns = helper.columns([
  helper.accessor('name', {header:'Prop'}),
  helper.accessor('type', {header:'Type'}),
  helper.accessor('defaultValue', {header:'Default'}),
  helper.accessor('description', {header:'Description', cell: ({getValue}) => <span className="relative block"><RegistryText>{getValue()}</RegistryText></span>}),
]);

export function PropsTable({rows}:{rows:ComponentPropRow[]}) {
  return <DataTable aria-label="Component props" data={rows} columns={columns} hidePagination emptyState={<EmptyState density="inline" icon="inbox" title="This component has no props of its own" />} />;
}
