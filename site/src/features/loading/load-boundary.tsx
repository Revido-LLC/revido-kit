'use client';

import {Component, startTransition, type ReactNode} from 'react';
import {Button} from '@revido/kit';
import {forgetFailures} from './lazy-part';
import {reloadIfOutdated} from './recover';

/** In place of a part that did not arrive: says so, and offers the way on. */
export function LoadProblem({onRetry}: {onRetry: () => void}) {
  return <div role="status" className="load-problem">
    <p>This part could not be loaded. Check your connection and try again.</p>
    <Button variant="outline" onPress={onRetry}>Try again</Button>
  </div>;
}

interface Props {
  children: ReactNode;
  /** What it holds. With another name it starts again. */
  name?: string;
  /** Shown instead of the message, for a picture that nobody needs. */
  fallback?: ReactNode;
}

/** Around a part that loads later, so that the rest of the page stays when it does not come. */
export class LoadBoundary extends Component<Props, {hasFailed: boolean; name?: string}> {
  state = {hasFailed: false, name: this.props.name};
  static getDerivedStateFromError() {return {hasFailed: true};}
  static getDerivedStateFromProps({name}: Props, state: {name?: string}) {return name === state.name ? null : {hasFailed: false, name};}
  componentDidCatch(error: unknown) {
    forgetFailures();
    if (this.props.fallback === undefined) void reloadIfOutdated(error);
  }
  render() {
    if (!this.state.hasFailed) return this.props.children;
    return this.props.fallback === undefined ? <LoadProblem onRetry={() => startTransition(() => this.setState({hasFailed: false}))} /> : this.props.fallback;
  }
}
