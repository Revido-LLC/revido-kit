export default function Docs() {
  return <main className="document">
    <a href="/" className="document-back">← Revido Kit</a>
    <div className="document-head"><span>GETTING STARTED</span><h1>Make it yours.</h1><p>Revido Kit brings together React components, design tokens, and themes.</p></div>
    <div className="doc-panel">
      <h2>Install</h2>
      <p>The public package is being prepared. Once it is released, install it from npm:</p>
      <pre><code>npm install @revido-llc/kit</code></pre>
      <p>Revido Kit uses React 19 and Tailwind CSS v4. Its Next.js adapter is optional.</p>
      <h2>Add styles</h2>
      <p>Import Tailwind and the Kit styles once in your global stylesheet:</p>
      <pre><code>{`@import "tailwindcss";\n@import "@revido-llc/kit/css";\n@import "@revido-llc/kit/css/fonts.css";`}</code></pre>
      <p>For Next.js, use the Kit&apos;s Next font adapter instead of the fonts stylesheet.</p>
      <h2>Wrap your app</h2>
      <p>Use KitProvider for router integration and motion. For Next.js App Router, use NextKitProvider from <code>@revido-llc/kit/next</code>.</p>
      <pre><code>{`import { KitProvider, Button } from "@revido-llc/kit";\n\n<KitProvider>\n  <Button>Get started</Button>\n</KitProvider>`}</code></pre>
      <h2>Compose a page</h2>
      <p>The page composer uses Kit components and synthetic sample data. The preview is a front-end starting point; connecting it to a production backend is separate work.</p>
      <a href="/build" className="text-link">Explore the composer ↗</a>
      <h2>Explore components</h2>
      <p>Browse each component&apos;s preview, examples and usage guidance.</p>
      <a href="/components" className="text-link">Explore components ↗</a>
    </div>
  </main>;
}
