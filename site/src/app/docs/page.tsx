import {Card, Icon, Link, Prose} from '@revido-llc/kit';
import kitPackage from '@revido-llc/kit/package.json';
import {ArrowLeft, ArrowUpRight} from 'lucide-react';
export default function Docs() {
  return <main className="document">
    <Link href="/" className="document-back"><Icon as={ArrowLeft} size="sm" /> Revido Kit</Link>
    <div className="document-head"><span>GETTING STARTED</span><h1>Make it yours.</h1><p>Revido Kit brings together React components, design tokens, and themes.</p></div>
    <Card className="doc-panel" padding="lg">
      <Prose>
      <h2>Before you start</h2>
      <p>Revido Kit is available on the <Link href="https://www.npmjs.com/package/@revido-llc/kit">public npm registry</Link> without registry credentials. Install the exact version used by this site&apos;s component demos:</p>
      <pre><code>{`npm install --save-exact @revido-llc/kit@${kitPackage.version}`}</code></pre>
      <p>The Kit uses React 19, Tailwind CSS v4, <code>lucide-react</code> and <code>motion</code>. Next.js is optional and is needed for the Next.js adapter. The editor is a separate optional entry point.</p>
      <p>Starting a Next.js app? The <Link href="https://github.com/Revido-LLC/revido-kit-starter-public">public starter template</Link> includes a projects table, an edit drawer, and a repo-local guide for coding agents.</p>
      <h2>1. Add styles</h2>
      <p>Import Tailwind and the Kit styles once in your global stylesheet:</p>
      <pre><code>{`@import "tailwindcss";\n@import "@revido-llc/kit/css";`}</code></pre>
      <p>The Kit stylesheet includes its tokens, theme and source scanning. For dark mode, put the <code>dark</code> class on the document&apos;s <code>html</code> element.</p>
      <h2>2. Load the font</h2>
      <p>For Next.js, load the Kit&apos;s self-hosted Inter font in the root layout:</p>
      <pre><code>{`import { revidoFont } from "@revido-llc/kit/next/font";\n\n<html className={revidoFont.variable}>\n  {/* Your application */}\n</html>`}</code></pre>
      <p>For other React setups, import the font stylesheet in your global CSS instead:</p>
      <pre><code>{`@import "@revido-llc/kit/css/fonts.css";`}</code></pre>
      <h2>3. Wrap your app</h2>
      <p>The provider connects Kit navigation to your router and sets up motion. For Next.js App Router, wrap your application with the adapter:</p>
      <pre><code>{`import { NextKitProvider } from "@revido-llc/kit/next";\n\n<NextKitProvider>{children}</NextKitProvider>`}</code></pre>
      <p>For other React apps, use <code>KitProvider</code>. Pass its <code>navigate</code> callback to use your router for links and buttons with an <code>href</code>.</p>
      <pre><code>{`import { KitProvider } from "@revido-llc/kit";\n\n<KitProvider navigate={(href) => router.push(href)}>\n  {children}\n</KitProvider>`}</code></pre>
      <h2>4. Use a component</h2>
      <pre><code>{`import { Button } from "@revido-llc/kit";\n\n<Button onPress={() => saveChanges()}>Save changes</Button>`}</code></pre>
      <p>Use labels for form fields and accessible names for icon-only controls. Each component reference includes its documented keyboard behavior and usage guidance where available.</p>
      <Link href="/components">Browse components <Icon as={ArrowUpRight} size="sm" /></Link>
      <h2>Use the Kit with AI agents</h2>
      <p>Every component page has a <strong>Use with AI</strong> menu: copy a ready-made prompt for Claude Code, Cursor, Codex or Lovable, copy the page as Markdown, or open it in Claude, ChatGPT or Cursor. Agents can also read the Kit directly:</p>
      <ul>
        <li><Link href="/llms.txt">llms.txt</Link>: the Kit-wide styling rules and an index of every component.</li>
        <li>Read each component as Markdown at <code>/components/&lt;name&gt;.md</code>, with props, keyboard behaviour and examples.</li>
        <li>In an existing project, open <code>dist/generated/llms.txt</code> and <code>dist/generated/docs/</code> inside the installed Kit package to find guidance for its exact version.</li>
      </ul>
      <h2>Compose a page</h2>
      <p>The page composer uses Kit components and synthetic sample data. The preview is a front-end starting point; connecting it to a production backend is separate work.</p>
      <Link href="/build">Explore the composer <Icon as={ArrowUpRight} size="sm" /></Link>
      </Prose>
    </Card>
  </main>;
}
