"use client";
import { createContext, useContext } from "react";
import type { RecordProviderProps } from "./record-provider";
import type { RecordRef, RecordResult, RecordSummary, RecordTypes } from "./types";

export interface RecordContextValue extends Omit<RecordProviderProps, "children"> {
  openRecord: (summary: RecordSummary) => void;
  closeRecord: () => void;
  current: RecordSummary | null;
  summaries: ReadonlyMap<string, RecordResult>;
  load: (refs: RecordRef[]) => Promise<RecordResult[]>;
}
export const RecordContext = createContext<RecordContextValue | null>(null);
/** Access the provider's loaders and panel navigation from a record surface. */
export function useRecordProvider(): RecordContextValue | null { return useContext(RecordContext); }
/** The app's own record types; undefined without a provider or without `recordTypes`. */
export const useRecordTypes = (): RecordTypes | undefined => useRecordProvider()?.recordTypes;
