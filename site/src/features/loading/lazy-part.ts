import {createElement, lazy, type ComponentType} from 'react';

const failed = new Set<() => void>();

/** Like `lazy`, but a load that failed can be tried again: React keeps the first answer of a `lazy` for good. */
export function lazyPart<Props extends object>(load: () => Promise<ComponentType<Props>>): ComponentType<Props> {
  let Part: ComponentType<Props>;
  const renew = () => {
    Part = lazy(() => load().then(part => ({default: part}), error => {failed.add(renew); throw error;})) as unknown as ComponentType<Props>;
  };
  renew();
  return function LazyPart(props: Props) {
    return createElement(Part, props);
  };
}

/** The next time they are drawn, parts that failed load again. Call it once the failure is on screen, never while drawing. */
export function forgetFailures() {
  for (const renew of failed) renew();
  failed.clear();
}
