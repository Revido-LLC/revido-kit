import {describe, expect, it} from 'vitest';
import {builderAgentPrompt} from './agent-handoff';

describe('builder prompt for a coding agent', () => {
  it('carries the visitor’s idea and points to the Kit docs', () => {
    const prompt = builderAgentPrompt('  A client directory ');
    expect(prompt).toContain('(@revido/kit): A client directory\n');
    expect(prompt).toContain('https://kit.revido.co/llms.txt');
    expect(prompt).toContain('npx @revido/kit init --yes');
  });
  it('still makes sense before anything is written', () => {
    expect(builderAgentPrompt(' ')).toContain('a project dashboard');
  });
});
