import {Button, Card, Icon, Link, MessageCopyButton, PageInset, Prose} from '@revido/kit';
import {ArrowUpRight} from 'lucide-react';
import {importText, scriptText} from '../../features/playground/export-theme';
import {CodeBlock} from '../../features/catalog/code-block';
import {StructuredData} from '../../features/seo/json-ld';
import {pageMetadata} from '../../features/seo/metadata';
import {breadcrumbJsonLd, docsPageJsonLd} from '../../features/seo/structured-data';

export const metadata = pageMetadata({path: '/docs', title: 'Quickstart — install the React component kit', description: 'Install Revido Kit in a React 19 and Tailwind CSS v4 app, load the font and theme, or start from the Next.js starter. Includes a guide for coding agents.', card: 'docs', type: 'article'});
export default function Docs() {
  const verifiedVersion = process.env.NEXT_PUBLIC_KIT_VERIFIED_VERSION;
  const installVersion = verifiedVersion || '0.14.0';
  const installPackage = verifiedVersion ? '@revido/kit' : '@revido-llc/kit';
  const release = `${installPackage}@${installVersion}`;
  const badgeHtmlSnippet = `${'<'}a href="https://kit.revido.co"><img src="https://kit.revido.co/badge.svg" alt="Built with Revido Kit" width="166" height="30" /></a>`;
  const badgeDarkHtmlSnippet = `${'<'}a href="https://kit.revido.co"><img src="https://kit.revido.co/badge-dark.svg" alt="Built with Revido Kit" width="166" height="30" /></a>`;
  const installCommands = [
    {manager: 'npm', command: `npm install --save-exact ${release}`},
    {manager: 'pnpm', command: `pnpm add --save-exact ${release}`},
  ];
  return <main id="main-content" tabIndex={-1} className="document">
    <StructuredData data={[docsPageJsonLd(), breadcrumbJsonLd([{name: 'Quickstart', path: '/docs'}])]} />
    <div className="document-hero">
      <PageInset className="document-head">
        <h1>Quickstart</h1>
        <p>Install Kit in your React app, or start with a working Next.js project.</p>
        <div className="install-commands" role="group" aria-label="Install commands">
          {installCommands.map(({manager, command}) => <div key={manager} className="install-command">
            <pre><code>{command}</code></pre>
            <MessageCopyButton text={command} label={`Copy ${manager} install command`} />
          </div>)}
        </div>
        <div className="document-actions">
          <Button href="https://github.com/Revido-LLC/revido-kit-starter-public" variant="outline" shape="control">Get the Next.js starter <Icon as={ArrowUpRight} size="sm" /></Button>
          <Button href="#coding-agents" variant="ghost" shape="control">Guide for coding agents</Button>
        </div>
      </PageInset>
    </div>
    <PageInset className="document-body">
    <Card padding="lg">
      <Prose>
      <h2>Before you start</h2>
      <p>Revido Kit is available on the <Link href={`https://www.npmjs.com/package/${installPackage}`}>public npm registry</Link> without registry credentials. {verifiedVersion ? 'This guide installs the version used by the component demos.' : 'This guide installs the public release. The local catalog may show upcoming APIs.'}</p>
      <p>The Kit uses React 19, Tailwind CSS v4, <code>lucide-react</code> and <code>motion</code>. Next.js is optional and is needed for the Next.js adapter. The editor is a separate optional entry point.</p>
      <h2>Set up in one step</h2>
      <p>Run this in your app. It installs the Kit if the app does not have it, adds the styles, the Kit&apos;s lint rules, the provider and a check script, and shows every change before it writes. The steps below explain each part, for when you prefer to do it by hand.</p>
      <CodeBlock label="Setup command code">{'npx @revido/kit init'}</CodeBlock>
      <h2>1. Add styles</h2>
      <p>Import Tailwind and the Kit styles once in your global stylesheet:</p>
      <CodeBlock label="Global stylesheet code">{`@import "tailwindcss";\n@import "${installPackage}/css";`}</CodeBlock>
      <p>The Kit stylesheet includes its tokens, theme and source scanning. For dark mode, put the <code>dark</code> class on the document&apos;s <code>html</code> element.</p>
      <h2 id="colors">2. Choose your colors</h2>
      <p>Your brand color is enough. The Kit makes every shade, hover, border and text color from it, for light and dark. Write your theme to a stylesheet with a small script, and run it again when a color changes:</p>
      <CodeBlock label="Theme script code">{scriptText({'colors.brand': '#0F766E'}, '', installPackage)}</CodeBlock>
      <p>Then import it after the Kit&apos;s own styles:</p>
      <CodeBlock label="Theme stylesheet code">{importText(installPackage)}</CodeBlock>
      <p><Link href="/colors">See every shade of your colors</Link>, or <Link href="/playground">change corners, depth and font too</Link> in the theme editor. Without this step your app has the Kit&apos;s own look.</p>
      <h2>3. Load the font</h2>
      <p>For Next.js, load the Kit&apos;s self-hosted Inter font in the root layout:</p>
      <CodeBlock label="Next.js font code">{`import { revidoFont } from "${installPackage}/next/font";\n\n<html className={revidoFont.variable}>\n  {/* Your application */}\n</html>`}</CodeBlock>
      <p>For other React setups, import the font stylesheet in your global CSS instead:</p>
      <CodeBlock label="Font stylesheet code">{`@import "${installPackage}/css/fonts.css";`}</CodeBlock>
      <h2>4. Wrap your app</h2>
      <p>The provider connects Kit navigation to your router and sets up motion. For Next.js App Router, wrap your application with the adapter:</p>
      <CodeBlock label="Next.js provider code">{`import { NextKitProvider } from "${installPackage}/next";\n\n<NextKitProvider>{children}</NextKitProvider>`}</CodeBlock>
      <p>For other React apps, use <code>KitProvider</code>. Pass its <code>navigate</code> callback to use your router for links and buttons with an <code>href</code>.</p>
      <CodeBlock label="React provider code">{`import { KitProvider } from "${installPackage}";\n\n<KitProvider navigate={(href) => router.push(href)}>\n  {children}\n</KitProvider>`}</CodeBlock>
      <h2>5. Use a component</h2>
      <CodeBlock label="Button example code">{`import { Button } from "${installPackage}";\n\n<Button onPress={() => saveChanges()}>Save changes</Button>`}</CodeBlock>
      <p>Use labels for form fields and accessible names for icon-only controls. Each component reference includes its documented keyboard behavior and usage guidance where available.</p>
      <Link href="/components">Browse components <Icon as={ArrowUpRight} size="sm" /></Link>
      <h2 id="check">Check your app</h2>
      <p>See how far your app uses the Kit, from 0 to 100, and each place that does not, with its file, line and fix:</p>
      <CodeBlock label="Check command code">{'npx @revido/kit check'}</CodeBlock>
      <p>For an app that already exists, <code>npx @revido/kit check --save</code> accepts what is there today in <code>kit-baseline.json</code>. From then on only new findings fail, so you can run the check on every pull request. The baseline can only get smaller.</p>
      <h2 id="coding-agents">Use the Kit with AI agents</h2>
      <p>Every component page has a <strong>Use with AI</strong> menu: copy a ready-made prompt for Claude Code, Cursor, Codex or Lovable, copy the page as Markdown, or open it in Claude, ChatGPT or Cursor. Agents can also read the Kit directly:</p>
      <ul>
        <li><Link href="/llms.txt">llms.txt</Link>: the Kit-wide styling rules and an index of every component.</li>
        <li>Read each component as Markdown at <code>/components/&lt;name&gt;.md</code>, with props, keyboard behaviour and examples.</li>
        <li>In an existing project, open <code>dist/generated/llms.txt</code> and <code>dist/generated/docs/</code> inside the installed Kit package to find guidance for its exact version.</li>
        <li>Let your agent run <code>npx @revido/kit check</code> before it finishes: each finding names the fix.</li>
      </ul>
      <h2>Compose a page</h2>
      <p>Start a chat, edit the preview, and select Download React project to keep a runnable Vite project. The preview and download use Kit components and synthetic sample data. Run these commands in the downloaded project.</p>
      <CodeBlock label="Project commands code">{'npm install\nnpm run dev'}</CodeBlock>
      <Link href="/#builder">Start a chat <Icon as={ArrowUpRight} size="sm" /></Link>
      <h2 id="badge">Badge for your README or footer</h2>
      <p>Using Revido Kit in your app? Add the light or dark badge to your README or site footer:</p>
      <p style={{display:'flex',flexWrap:'wrap',gap:'12px',alignItems:'center'}}>
        <img src="/badge.svg" alt="Built with Revido Kit (light)" width={166} height={30} />
        <img src="/badge-dark.svg" alt="Built with Revido Kit (dark)" width={166} height={30} />
      </p>
      <CodeBlock label="Badge Markdown code">{'[![Built with Revido Kit](https://kit.revido.co/badge.svg)](https://kit.revido.co)'}</CodeBlock>
      <CodeBlock label="Light badge HTML code">{badgeHtmlSnippet}</CodeBlock>
      <CodeBlock label="Dark badge HTML code">{badgeDarkHtmlSnippet}</CodeBlock>
      </Prose>
    </Card>
    </PageInset>
  </main>;
}
