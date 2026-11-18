import { Children, Fragment, cloneElement, isValidElement, type ReactNode } from "react";

/**
 * Children with fragments unwrapped, every element keyed uniquely and stably.
 *
 * `Children.toArray` restarts keys at ".0" inside each fragment it's given, so naively
 * unwrapping fragments yields siblings that share a key (React's "two children with the same
 * key" warning, and children dropped or duplicated on update). The fragment's own key is
 * carried down as a prefix instead.
 */
export function flattenChildren(nodes: ReactNode, prefix = ""): ReactNode[] {
  return Children.toArray(nodes).flatMap((child) => {
    if (isValidElement<{ children?: ReactNode }>(child) && child.type === Fragment) return flattenChildren(child.props.children, `${prefix}${child.key}/`);
    return [prefix && isValidElement(child) ? cloneElement(child, { key: `${prefix}${child.key}` }) : child];
  });
}
