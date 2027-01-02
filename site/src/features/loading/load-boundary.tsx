'use client';

import {Component, startTransition, useCallback, useLayoutEffect, useRef, useState, type ReactNode, type RefObject} from 'react';
import {Button} from '@revido/kit';
import {useGivesFocusTo} from './keep-place';
import {forgetFailures} from './lazy-part';
import {reloadIfOutdated} from './recover';

/**
 * In place of a part that did not arrive: says so, and offers the way on. It stands there empty while nothing is wrong,
 * because screen readers only hear what comes into a status that is already in the page. `problem` is a new object for
 * every failure.
 */
export function LoadProblem({problem, onRetry}: {problem: object | null; onRetry: () => void}) {
  const box = useRef<HTMLDivElement>(null);
  return <div ref={box} role="status" className={problem ? 'load-problem' : 'sr-only'}>{problem && <Problem problem={problem} onRetry={onRetry} box={box} />}</div>;
}

function Problem({problem, onRetry, box}: {problem: object; onRetry: () => void; box: RefObject<HTMLElement | null>}) {
  const [tried, setTried] = useState<object | null>(null);
  const isTrying = tried === problem;
  useGivesFocusTo(box, ({parentElement}) => [parentElement]);
  return <>
    <p>{isTrying ? 'Loading again…' : 'This part could not be loaded. Check your connection and try again.'}</p>
    <Button variant="outline" pending={isTrying} onPress={() => {setTried(problem); onRetry();}}>Try again</Button>
  </>;
}

interface Props {
  children: ReactNode;
  /** What it holds. With another name it starts again. */
  name?: string;
  /** Shown instead of the message, for a picture that nobody needs. */
  fallback?: ReactNode;
}

interface CatchProps extends Props {
  /** With another one it starts again. */
  attempt: string;
  onProblem: () => void;
}

/** React draws everything in the boundary that caught an error anew, so the message stands beside it, not in it. */
class Catch extends Component<CatchProps, {hasFailed: boolean; attempt: string}> {
  state = {hasFailed: false, attempt: this.props.attempt};
  static getDerivedStateFromError() {return {hasFailed: true};}
  static getDerivedStateFromProps({attempt}: CatchProps, state: {attempt: string}) {return attempt === state.attempt ? null : {hasFailed: false, attempt};}
  componentDidCatch(error: unknown) {
    forgetFailures();
    if (this.props.fallback !== undefined) return;
    this.props.onProblem();
    void reloadIfOutdated(error);
  }
  render() {return this.state.hasFailed ? this.props.fallback : this.props.children;}
}

function Arrived({onArrived}: {onArrived: () => void}) {
  useLayoutEffect(() => onArrived(), [onArrived]);
  return null;
}

/** Around a part that loads later, so that the rest of the page stays when it does not come. */
export function LoadBoundary({children, name = '', fallback}: Props) {
  const [problem, setProblem] = useState<object | null>(null);
  const [tries, setTries] = useState(0);
  const attempt = `${name} ${tries}`;
  const clear = useCallback(() => setProblem(null), []);
  return <>
    <Catch attempt={attempt} fallback={fallback} onProblem={() => setProblem({})}>{children}<Arrived key={attempt} onArrived={clear} /></Catch>
    {/* In a transition what is on screen stays, here the message, until the part is there or has failed again. */}
    {fallback === undefined && <LoadProblem problem={problem} onRetry={() => startTransition(() => setTries(tries + 1))} />}
  </>;
}
