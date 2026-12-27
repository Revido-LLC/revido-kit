"use client";

import { createContext } from "react";

/** Internal rail placement: rail groups always use a single aligned row column. */
export const PropertyRailContext = createContext(false);

/** Internal shared-track placement; standalone rail rows keep their own two tracks. */
export const PropertyGridContext = createContext(false);

/** Internal label association shared by the property controls. */
export const PropertyControlContext = createContext<string | undefined>(undefined);
