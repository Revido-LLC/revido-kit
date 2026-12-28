"use client";

import { useLayoutEffect, useRef } from "react";

/** The latest props, for a handler or an accepted proposal that runs long after the render that made it. */
export function useCurrentProps<T>(props: T) {
  const propsRef = useRef(props);
  useLayoutEffect(() => { propsRef.current = props; });
  return propsRef;
}
