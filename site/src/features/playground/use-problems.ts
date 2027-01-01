import {useEffect, useState} from 'react';
import type {Look} from './model';
import {lookForProblems, type Problem} from './readability';

/**
 * Finds what is hard to read once a change has settled, in steps that leave room for everything else. `atStart` is what
 * the build found for the theme the page opens with, so the page says it from the start.
 */
export function useProblems(look: Look, atStart?: readonly Problem[]): readonly Problem[] | null {
  const [found, setFound] = useState<{look: Look; problems: readonly Problem[]} | null>(atStart ? {look, problems: atStart} : null);
  useEffect(() => {
    if (atStart && Object.keys(look).length === 0) return setFound({look, problems: atStart});
    const work = lookForProblems(look);
    let timer = setTimeout(function next() {
      const end = performance.now() + 8;
      let step = work.next();
      while (!step.done && performance.now() < end) step = work.next();
      if (step.done) setFound({look, problems: step.value});
      else timer = setTimeout(next);
    }, 200);
    return () => clearTimeout(timer);
  }, [look, atStart]);
  return found && found.problems;
}
