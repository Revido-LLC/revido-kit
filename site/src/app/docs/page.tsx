import {readFileSync} from 'node:fs';
import {join} from 'node:path';
import {Button, Icon, Link} from '@revido/kit';
import {ArrowUpRight} from 'lucide-react';
import {BadgeCode} from '../../features/docs/badge-code';
import {Code} from '../../features/docs/code';
import {Command} from '../../features/docs/command';
import {addDev, inOrder, installKit, KIT, RELEASE, RUN_PROJECT, runKit} from '../../features/docs/commands';
import {asPage} from '../../features/docs/first-screen-code';
import {OnThisPage, type Part} from '../../features/docs/on-this-page';
import {ColorStep, DarkPicture, FirstScreenPicture, LanguagePicture, StartPicture} from '../../features/docs/pictures';
import styles from '../../features/docs/docs.module.css';
import {StructuredData} from '../../features/seo/json-ld';
import {pageMetadata} from '../../features/seo/metadata';
import {breadcrumbJsonLd, docsPageJsonLd} from '../../features/seo/structured-data';

export const metadata = pageMetadata({path: '/docs', title: 'Quickstart — install the React component kit', description: 'Install Revido Kit in a React 19 and Tailwind CSS v4 app, load the font and theme, or start from the Next.js starter. Includes a guide for coding agents.', card: 'docs', type: 'article'});

const PARTS: readonly Part[] = [
  {id: 'start', title: 'Start'},
  {id: 'what-it-did', title: 'What it did'},
  {id: 'colors', title: 'Choose your colors'},
  {id: 'first-screen', title: 'Build a first screen'},
  {id: 'dark-mode', title: 'Dark mode'},
  {id: 'languages', title: 'Languages'},
  {id: 'check', title: 'Keep up to date'},
  {id: 'coding-agents', title: 'Coding agents'},
  {id: 'without-nextjs', title: 'Without Next.js'},
  {id: 'badge', title: 'Badge'},
];

const LAYOUT = `import type { Metadata } from "next";
import "./globals.css";
import { revidoFont } from "${KIT}/next/font";
import { NextKitProvider } from "${KIT}/next";

export const metadata: Metadata = { title: "My app" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={revidoFont.variable}>
      <body><NextKitProvider>{children}</NextKitProvider></body>
    </html>
  );
}`;

const DARK_LAYOUT = `import { ThemeScript } from "${KIT}/next/theme-script";

<html lang="en" className={revidoFont.variable} suppressHydrationWarning>
  <head><ThemeScript /></head>
  <body><NextKitProvider>{children}</NextKitProvider></body>
</html>`;

const SET_MODE = `export function setColorMode(mode: "light" | "dark") {
  localStorage.setItem("revido-color-mode", mode);
  document.documentElement.classList.toggle("dark", mode === "dark");
  document.documentElement.style.colorScheme = mode;
}`;

const MESSAGES = `import { NextKitProvider } from "${KIT}/next";
import type { KitMessages } from "${KIT}";

const messages = {
  "Display options": "Weergaveopties",
  "Select row {row}": "Rij {row} selecteren",
  "Retry": "Opnieuw proberen",
} satisfies KitMessages;

<NextKitProvider locale="nl-NL" messages={messages}>{children}</NextKitProvider>`;

const CHECK_RESULT = `Score 77 of 100: 9 elements in 2 files, 2 findings.

                      Found
Restyled components       1
Colors                    1

Restyled components. Use the prop the message names; className is for placement only.
  app/page.tsx:4:96  restyle  \`Button\` owns shape: rounded-none. Placement classes (width, position, order) are fine; space with the parent's \`gap-*\`.

…`;

const AGENT_PROMPT = `Use ${KIT} for the interface of this project.
Read https://kit.revido.co/llms.txt first. If the Kit is not set up yet, follow https://kit.revido.co/docs.
Find a component with "npx ${KIT} find <words>" and read its page with "npx ${KIT} docs <Component>" before you use it.
Before you finish, run "npx ${KIT} check", fix each new finding, and look at the result in a browser at desktop and phone widths.`;

export default function Docs() {
  const firstScreen = asPage(readFileSync(join(process.cwd(), 'src/features/docs/first-screen.tsx'), 'utf8'));
  return <main id="main-content" tabIndex={-1} className="document">
    <StructuredData data={[docsPageJsonLd(), breadcrumbJsonLd([{name: 'Quickstart', path: '/docs'}])]} />
    <div className={styles.frame}>
      <header className={styles.intro}>
        <h1>Quickstart</h1>
        <p>Add the Kit to your React app, choose your colors and build a first screen.</p>
        <div className={styles.actions}>
          <Button size="lg" variant="outline" href="https://github.com/Revido-LLC/revido-kit-starter-public">Get the Next.js starter<Icon as={ArrowUpRight} /></Button>
          <Button size="lg" variant="ghost" href="#coding-agents">Guide for coding agents</Button>
        </div>
      </header>
      <OnThisPage parts={PARTS} />
      <div className={styles.parts}>

        <section id="start" className={styles.part} aria-labelledby="start-title">
          <h2 id="start-title">Start</h2>
          <p className={styles.text}>Run this in your app. You need React 19 and Tailwind CSS v4.</p>
          <Command label="install command" commands={inOrder(installKit(RELEASE), runKit('init'))} />
          <p className={styles.text}>The first line installs the Kit from the <Link href={`https://www.npmjs.com/package/${KIT}`}>public npm registry</Link>; you need no account. The second sets up your app. It shows every change and asks before it writes.</p>
          <p className={styles.text}>{RELEASE ? 'This is the version used by the component demos on this site.' : 'This installs the newest public release. A component on this site can be newer than that release.'} No app yet? The Next.js starter has all of this done.</p>
          <StartPicture />
        </section>

        <section id="what-it-did" className={styles.part} aria-labelledby="what-it-did-title">
          <h2 id="what-it-did-title">What it did</h2>
          <p className={styles.text}>The setup adds a few lines to the files below. You can also do it by hand. Does your app have no <code>src</code> folder? Then leave that part out of each path.</p>
          <div className={styles.changes}>
            <div className={styles.change}>
              <div><h3>Styles</h3><p>Colors, sizes and dark mode of the Kit. Tailwind finds the Kit&apos;s classes by itself.</p></div>
              <Code label="global stylesheet" file="src/app/globals.css" lang="css" added={[2]}>{`@import "tailwindcss";\n@import "${KIT}/css";`}</Code>
            </div>
            <div className={styles.change}>
              <div><h3>Provider</h3><p>Connects links and buttons to your router, and sets up motion.</p></div>
              <Code label="provider" file="src/app/layout.tsx" lang="tsx">{`import { NextKitProvider } from "${KIT}/next";\n\n<body><NextKitProvider>{children}</NextKitProvider></body>`}</Code>
            </div>
            <div className={styles.change}>
              <div><h3>Lint rules</h3><p>Tell you, and your coding agent, when code works against the Kit.</p></div>
              <Code label="lint rules" file="eslint.config.mjs" lang="tsx">{`import { kitEslint } from "${KIT}/eslint";\n\n...kitEslint({ tailwindEntry: "src/app/globals.css" }),`}</Code>
            </div>
            <div className={styles.change}>
              <div><h3>Check script</h3><p>Shows how far your app uses the Kit. <Link href="#check">More about the check</Link>.</p></div>
              <Code label="check script" file="package.json" lang="json">{'"kit:check": "revido check"'}</Code>
            </div>
          </div>
          <h3>Add the font</h3>
          <p className={styles.text}>One thing is left for you. The Kit comes with its own Inter font; load it in your root layout. With the provider from above, the whole file looks like this:</p>
          <Code label="root layout" file="src/app/layout.tsx" lang="tsx" added={[3, 4, 10, 11]}>{LAYOUT}</Code>
        </section>

        <section id="colors" className={styles.part} aria-labelledby="colors-title">
          <h2 id="colors-title">Choose your colors</h2>
          <p className={styles.text}>Your brand color is enough. The Kit makes every shade, hover, border and text color from it, for light and dark. Without this step your app has the Kit&apos;s default theme.</p>
          <ColorStep />
        </section>

        <section id="first-screen" className={styles.part} aria-labelledby="first-screen-title">
          <h2 id="first-screen-title">Build a first screen</h2>
          <p className={styles.text}>A list of orders for a flower shop, with a form that adds one. Paste it into <code>src/app/page.tsx</code> and start your app.</p>
          <FirstScreenPicture />
          <Code label="first screen" file="src/app/page.tsx" lang="tsx" tall>{firstScreen}</Code>
          <p className={styles.text}>Give each field a label, and each button with only an icon a name. The page of a component shows its props, its keyboard keys and examples to copy.</p>
          <div className={styles.actions}><Button variant="outline" href="/components">Browse components</Button><Button variant="ghost" href="/examples">See whole pages</Button></div>
        </section>

        <section id="dark-mode" className={styles.part} aria-labelledby="dark-mode-title">
          <h2 id="dark-mode-title">Dark mode</h2>
          <p className={styles.text}>Put the class <code>dark</code> on the <code>html</code> element, and every component follows. To use the setting of the device and the choice somebody made before, add one script to your root layout. It runs before the page shows, so nothing flashes.</p>
          <DarkPicture />
          <Code label="dark mode script" file="src/app/layout.tsx" lang="tsx" added={[1, 3, 4]}>{DARK_LAYOUT}</Code>
          <p className={styles.text}>Call this from your own button or menu. The script reads the same value on the next visit.</p>
          <Code label="dark mode switch" file="src/color-mode.ts" lang="tsx">{SET_MODE}</Code>
        </section>

        <section id="languages" className={styles.part} aria-labelledby="languages-title">
          <h2 id="languages-title">Right to left, and other languages</h2>
          <p className={styles.text}>Give the provider a <code>locale</code> for dates, numbers and calendars. For a language such as Arabic or Hebrew, also put <code>dir=&quot;rtl&quot;</code> on the <code>html</code> element: the layout turns around.</p>
          <LanguagePicture />
          <p className={styles.text}>The words the Kit brings itself, such as the name of a close button, are English until you translate them. What you leave out stays English.</p>
          <Code label="translation" file="src/app/layout.tsx" lang="tsx">{MESSAGES}</Code>
          <p className={styles.text}><Link href="https://github.com/Revido-LLC/revido-kit/blob/main/LOCALIZATION.md">Every word you can translate</Link> is listed per component.</p>
        </section>

        <section id="check" className={styles.part} aria-labelledby="check-title">
          <h2 id="check-title">Keep up to date</h2>
          <p className={styles.text}>After you install a newer version, let the Kit repair your code. It rewrites old import paths and fixes what has only one answer. Commit your work first, and read the changes after.</p>
          <Command label="upgrade command" commands={inOrder(installKit('latest'), runKit('upgrade'))} />
          <h3>Check your app</h3>
          <p className={styles.text}>See how far your app uses the Kit, from 0 to 100, and each place that does not, with its file, line and fix.</p>
          <Command label="check command" commands={runKit('check')} />
          <Code label="result of a check" file="What you get" lang="text" wrap>{CHECK_RESULT}</Code>
          <p className={styles.text}>The check uses ESLint. If the setup said that packages are missing, add them:</p>
          <Command label="lint packages command" commands={addDev('eslint eslint-plugin-better-tailwindcss typescript-eslint')} />
          <h3>In an app that already exists</h3>
          <p className={styles.text}>Accept what is there today. It is saved in <code>kit-baseline.json</code>; commit that file. From then on only new findings fail, so you can run the check on every pull request. The list can only get smaller.</p>
          <Command label="baseline command" commands={runKit('check --save')} />
        </section>

        <section id="coding-agents" className={styles.part} aria-labelledby="coding-agents-title">
          <h2 id="coding-agents-title">Use the Kit with AI agents</h2>
          <p className={styles.text}>Paste this into Claude Code, Cursor, Codex or another agent. It tells the agent where to read, so it does not have to guess.</p>
          <Code label="prompt for your agent" file="Prompt for your agent" lang="md" wrap>{AGENT_PROMPT}</Code>
          <p className={styles.text}>Each component page also has a <strong>Use with AI</strong> menu: copy a ready prompt for that component, copy the page as Markdown, or open it in Claude, ChatGPT or Cursor.</p>
          <h3>What agents can read</h3>
          <ul className={styles.text}>
            <li><Link href="/llms.txt">llms.txt</Link>: the styling rules of the Kit and an index of every component.</li>
            <li><code>/components/&lt;name&gt;.md</code>: one component as Markdown, with props, keyboard keys and examples. <Link href="/components/button.md">See the one for Button</Link>.</li>
            <li><code>dist/generated/llms.txt</code> and <code>dist/generated/docs/</code> inside the installed package: the same, for exactly your version.</li>
          </ul>
          <h3>Search from the command line</h3>
          <p className={styles.text}>Both read the version that is installed in the project.</p>
          <Command label="search commands" commands={inOrder(runKit('find date range'), runKit('docs DateRangePicker'))} />
          <h3>Or start from an idea</h3>
          <p className={styles.text}>Describe a page in the page builder, and it writes a prompt for your coding agent. Or open a starter there and choose Download React project. You get a Vite project that runs, made from Kit components and synthetic sample data. Run this in it:</p>
          <Command label="project commands" commands={RUN_PROJECT} />
          <div className={styles.actions}><Button variant="outline" href="/build">Open the page builder</Button></div>
        </section>

        <section id="without-nextjs" className={styles.part} aria-labelledby="without-nextjs-title">
          <h2 id="without-nextjs-title">Without Next.js</h2>
          <p className={styles.text}>The Kit works in any React app, and the setup command knows Vite too. Two things differ: the font comes from a stylesheet, and the provider has another name.</p>
          <Code label="global stylesheet with font" file="src/index.css" lang="css">{`@import "tailwindcss";\n@import "${KIT}/css";\n@import "${KIT}/css/fonts.css";`}</Code>
          <Code label="provider without Next.js" file="src/main.tsx" lang="tsx">{`import { KitProvider } from "${KIT}";\n\n<KitProvider navigate={(href) => router.push(href)}>\n  <App />\n</KitProvider>`}</Code>
          <p className={styles.text}>Pass the function of your own router to <code>navigate</code>. Links and buttons with an <code>href</code> then change the page without loading it again. For dark mode, put the class <code>dark</code> on the <code>html</code> element yourself.</p>
          <p className={styles.text}>The Kit also uses <code>lucide-react</code> and <code>motion</code>. The text editor is a part of its own, with extra packages: install those only when you use it.</p>
        </section>

        <section id="badge" className={styles.part} aria-labelledby="badge-title">
          <h2 id="badge-title">Badge for your README or footer</h2>
          <p className={styles.text}>Do you use Revido Kit in your app? Show it with a light or a dark badge.</p>
          <BadgeCode />
        </section>
      </div>
    </div>
  </main>;
}
