import {jsonLdScript, type JsonLd} from './structured-data';

/** Renders schema.org data as an inline JSON-LD script. Server-rendered, so crawlers read it without running JavaScript. */
export function StructuredData({data}: {data: JsonLd | JsonLd[]}) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{__html: jsonLdScript(data)}} />;
}
