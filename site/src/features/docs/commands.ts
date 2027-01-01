export const MANAGERS = ['npm', 'pnpm', 'yarn', 'bun'] as const;
export type Manager = typeof MANAGERS[number];
export const isManager = (value: unknown): value is Manager => MANAGERS.includes(value as Manager);

export const KIT = '@revido/kit';

/** One command in the words of each package manager. */
export type Commands = Record<Manager, string>;

/** Yarn leaves out peer packages, which the others install by themselves. */
const YARN_PEERS = 'lucide-react motion';

export const installKit = (version?: string): Commands => {
  const kit = version ? `${KIT}@${version}` : KIT;
  return {
    npm: `npm install --save-exact ${kit}`,
    pnpm: `pnpm add --save-exact ${kit}`,
    yarn: `yarn add --exact ${kit} ${YARN_PEERS}`,
    bun: `bun add --exact ${kit}`,
  };
};

/** Runs the Kit's own command line from the installed package. */
export const runKit = (command: string): Commands => ({
  npm: `npx ${KIT} ${command}`,
  pnpm: `pnpm exec revido ${command}`,
  yarn: `yarn revido ${command}`,
  bun: `bunx ${KIT} ${command}`,
});

export const addDev = (packages: string): Commands => ({
  npm: `npm install -D ${packages}`,
  pnpm: `pnpm add -D ${packages}`,
  yarn: `yarn add -D ${packages}`,
  bun: `bun add -d ${packages}`,
});

export const RUN_PROJECT: Commands = {
  npm: 'npm install\nnpm run dev',
  pnpm: 'pnpm install\npnpm dev',
  yarn: 'yarn install\nyarn dev',
  bun: 'bun install\nbun run dev',
};

/** Several commands under each other, in one block that is copied as a whole. */
export const inOrder = (...all: readonly Commands[]): Commands =>
  Object.fromEntries(MANAGERS.map(manager => [manager, all.map(commands => commands[manager]).join('\n')])) as Commands;
