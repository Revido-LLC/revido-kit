'use client';
import {createContext, useContext, useState, type ReactNode} from 'react';

type QueryState = readonly [query: string, setQuery: (query: string) => void];
const CatalogQueryContext = createContext<QueryState | null>(null);

/** The gallery and the side navigation search together: what someone types in one place narrows both. */
export function CatalogQueryProvider({children}: {children: ReactNode}) {
  return <CatalogQueryContext value={useState('')}>{children}</CatalogQueryContext>;
}

export function useCatalogQuery(): QueryState {
  const own = useState('');
  return useContext(CatalogQueryContext) ?? own;
}
