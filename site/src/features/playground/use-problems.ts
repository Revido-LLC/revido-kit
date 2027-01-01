import {useEffect, useState} from 'react';
import type {Look} from './model';
import {lookForProblems, type Problem} from './readability';

/**
 * Finds what is hard to read once a change has settled, in steps that leave room for everything else. `atStart` is what
 * the build found for the Kit's own theme. Null while nobody has looked at this theme yet and the last answer was that all
 * is well: that is not known for the new one. What was hard to read before stays until the new answer is there.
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
  if (atStart && Object.keys(look).length === 0) return atStart;
  return found && (found.look === look || found.problems.length > 0) ? found.problems : null;
}
