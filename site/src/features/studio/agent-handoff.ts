import {KIT_BASE_URL} from '../catalog/agent-prompt';
import {agentSetUp} from '../docs/commands';

/** The visitor's idea as a prompt for their own coding agent, for when the builder cannot generate the page. */
export function builderAgentPrompt(idea: string): string {
  return [
    `Build this React page with Revido Kit (@revido/kit): ${idea.trim() || 'a project dashboard with a task table and project overview.'}`,
    '',
    `If the Kit is not set up yet, run: ${agentSetUp()}`,
    `Follow the Kit-wide rules in ${KIT_BASE_URL}/llms.txt. Read ${KIT_BASE_URL}/components/<name>.md before using a component.`,
    'Use Kit components and tokens rather than custom controls. Use sample data, label it, then run the project checks and try the page with a keyboard at desktop and phone widths.',
  ].join('\n');
}
