import {useEffect, useState} from 'react';
import type {Look} from './model';
import {lookForProblems, type Problem} from './readability';

/** Finds what is hard to read once a change has settled, in steps that leave room for everything else. */
export function useProblems(look: Look): readonly Problem[] | null {
  const [found, setFound] = useState<{look: Look; problems: readonly Problem[]} | null>(null);
  useEffect(() => {
    const work = lookForProblems(look);
    let timer = setTimeout(function next() {
      const end = performance.now() + 8;
      let step = work.next();
      while (!step.done && performance.now() < end) step = work.next();
      if (step.done) setFound({look, problems: step.value});
      else timer = setTimeout(next);
    }, 200);
    return () => clearTimeout(timer);
  }, [look]);
  return found && found.problems;
}
