'use client';

import {DataTable} from '@revido-llc/kit';

export type ComponentPropRow = {id:string; name:string; type:string; defaultValue:string; description:string};

const columns = [
  {accessorKey:'name', header:'Prop'},
  {accessorKey:'type', header:'Type'},
  {accessorKey:'defaultValue', header:'Default'},
  {accessorKey:'description', header:'Description'},
];

export function PropsTable({rows}:{rows:ComponentPropRow[]}) {
  return <DataTable aria-label="Component props" data={rows} columns={columns} hidePagination />;
}
