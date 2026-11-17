"use client";

import { useKitMessages } from "../providers/kit-messages";
import { Fragment, createElement, type ReactNode } from "react";
import { cn } from "../lib/cn";
import { Link } from "../components/link/link";
import { fromMarkdown } from "./codec/from-markdown";
import { dropUnsafePresentation, safeTextStyle } from "./codec/text-style";
import {
  validateRichDoc,
  type RichDoc,
  type RichMark,
  type RichNode,
} from "./codec/schema";
import { richTextClassName } from "./rich-text-styles";
import type { EditorProps, MediaSrcResolver, ReferenceAttrs, ReferenceSource } from "./types";
import { MediaPlaceholder, MediaSessionProvider, useMediaSession, useMediaSrc } from "./media-session";
import { useReferenceSources } from "./reference-provider";
import { ReferenceChip } from "./reference-chip";
import { VideoMedia } from "./video-media";

function ReadOnlyImage({ attrs: a }: { attrs: Record<string, unknown> }) {
  const media = useMediaSrc(String(a.src), "image");
  return <span className="inline-flex max-w-full flex-col gap-1 align-middle">
    {media.src ? <img src={media.src} onError={media.onError} alt={String(a.alt ?? "")} title={a.title ? String(a.title) : undefined} width={a.width ? Number(a.width) : undefined} height={a.height ? Number(a.height) : undefined} className="h-auto max-w-full rounded-card" /> : <MediaPlaceholder kind="image" loading={media.loading} />}
    {a.caption ? <span className="text-xs text-foreground-tertiary">{String(a.caption)}</span> : null}
  </span>;
}
/** Read-only canonical JSON, with Markdown fallback for records awaiting backfill. No editor engine or DOM is needed. */
export function EditorReadOnly({
  value,
  markdown = "",
  className,
  commentAnchors,
  sources: configuredSources,
  resolveMediaSrc,
}: {
  /** Controlled value displayed by the editor read only; provide it when the application owns the current value. */
  value?: RichDoc;
  /** Markdown document rendered by editor read only; provide it when rich JSON content is unavailable. */
  markdown?: string;
  className?: string;
  /** Comment ranges shown in editor read only; provide them when readers can inspect anchored feedback. */
  commentAnchors?: EditorProps["commentAnchors"];
  /** Reference sources available to editor read only; provide them when mentions or linked records can be inserted. */
  sources?: ReferenceSource[];
  /** Resolver for private media URLs in editor read only; provide it when stored paths need signed display URLs. */
  resolveMediaSrc?: MediaSrcResolver;
}) {
  const t = useKitMessages();
  const media = useMediaSession(resolveMediaSrc);
  const sources = useReferenceSources(configuredSources);
  // Stored text style or alignment that cannot be shown safely is dropped rather than failing to render.
  const result = validateRichDoc(dropUnsafePresentation(value ?? fromMarkdown(markdown)));
  if (!result.ok) throw new Error(result.reason);
  const anchor = (children: ReactNode, id: string) => (
    <mark
      data-comment-anchor={id}
      className="rounded-sm bg-warning-subtle text-foreground"
      {...(commentAnchors?.onAnchorClick
        ? {
            role: "button",
            tabIndex: 0,
            onClick: () => commentAnchors.onAnchorClick?.(id),
            onKeyDown: (event: React.KeyboardEvent) => {
              if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                commentAnchors.onAnchorClick?.(id);
              }
            },
          }
        : {})}
    >
      {children}
    </mark>
  );
  const mark = (children: ReactNode, m: RichMark): ReactNode => {
    switch (m.type) {
      case "bold":
        return <strong>{children}</strong>;
      case "italic":
        return <em>{children}</em>;
      case "underline":
        return <u>{children}</u>;
      case "strike":
        return <s>{children}</s>;
      case "code":
        return <code>{children}</code>;
      case "highlight":
        return <mark>{children}</mark>;
      case "textStyle": {
        const style = safeTextStyle(m.attrs);
        return Object.keys(style).length ? <span style={style}>{children}</span> : children;
      }
      case "commentAnchor":
        return anchor(children, String(m.attrs?.id ?? ""));
      case "link":
        return (
          <Link href={String(m.attrs?.href)} rel="noopener noreferrer">
            <span title={m.attrs?.title ? String(m.attrs.title) : undefined}>
              {children}
            </span>
          </Link>
        );
      default:
        return children;
    }
  };
  const size = (node: RichNode): number =>
    node.type === "text"
      ? node.text?.length ?? 0
      : node.content
      ? 2 + node.content.reduce((n, c) => n + size(c), 0)
      : ["paragraph", "heading", "codeBlock"].includes(node.type)
      ? 2
      : 1;
  function renderNode(node: RichNode, pos: number): ReactNode {
    let offset = pos + 1;
    const children = (node.content ?? []).map((child, i) => {
      const childPos = offset;
      offset += size(child);
      return <Fragment key={i}>{renderNode(child, childPos)}</Fragment>;
    });
    const a = node.attrs ?? {};
    let content: ReactNode;
    switch (node.type) {
      case "text": {
        const text = node.text ?? "";
        const cuts = new Set([0, text.length]);
        const ranges = (commentAnchors?.anchors ?? []).filter(
          (r) => r.from < pos + text.length && r.to > pos
        );
        for (const r of ranges) {
          cuts.add(Math.max(0, r.from - pos));
          cuts.add(Math.min(text.length, r.to - pos));
        }
        const points = [...cuts].sort((x, y) => x - y);
        content = points.slice(0, -1).map((from, i) => {
          const textPart = text.slice(from, points[i + 1]);
          const range = ranges.find(
            (r) => r.from <= pos + from && r.to >= pos + points[i + 1]!
          );
          return (
            <Fragment key={from}>
              {range ? anchor(textPart, range.id) : textPart}
            </Fragment>
          );
        });
        break;
      }
      case "paragraph":
        content = <p style={["left", "center", "right", "justify"].includes(String(a.textAlign)) ? { textAlign: a.textAlign as "left" | "center" | "right" | "justify" } : undefined}>{children}</p>;
        break;
      case "heading":
        content = createElement(`h${Number(a.level ?? 1)}`, null, children);
        break;
      case "blockquote":
        content = <blockquote>{children}</blockquote>;
        break;
      case "bulletList":
        content = <ul>{children}</ul>;
        break;
      case "orderedList":
        content = <ol start={Number(a.start ?? 1)}>{children}</ol>;
        break;
      case "taskList":
        content = <ul data-type="taskList">{children}</ul>;
        break;
      case "listItem":
        content = <li>{children}</li>;
        break;
      case "taskItem":
        content = (
          <li data-type="taskItem" data-checked={Boolean(a.checked)}>
            <span
              role="checkbox"
              aria-checked={Boolean(a.checked)}
              aria-label={a.checked ? t("Completed") : t("Incomplete")}
              className="flex h-[1lh] shrink-0 items-center text-foreground-tertiary"
            >
              {a.checked ? "☑" : "☐"}
            </span>
            <div>{children}</div>
          </li>
        );
        break;
      case "codeBlock":
        content = (
          <pre>
            <code>{children}</code>
          </pre>
        );
        break;
      case "hardBreak":
        content = <br />;
        break;
      case "horizontalRule":
        content = <hr />;
        break;
      case "image":
        content = <ReadOnlyImage attrs={a} />;
        break;
      case "reference":
        content = (
          <ReferenceChip
            attrs={a as unknown as ReferenceAttrs}
            sources={sources}
          />
        );
        break;
      case "video":
        content = <VideoMedia attrs={a} />;
        break;
      case "table":
        content = (
          // eslint-disable-next-line no-restricted-syntax -- Document tables are static prose; Kit Table requires an interactive React Aria collection.
          <table>
            <tbody>{children}</tbody>
          </table>
        );
        break;
      case "tableRow":
        content = <tr>{children}</tr>;
        break;
      case "tableCell":
      case "tableHeader":
        content = createElement(
          node.type === "tableCell" ? "td" : "th",
          { colSpan: Number(a.colspan ?? 1), rowSpan: Number(a.rowspan ?? 1) },
          children
        );
        break;
      default:
        content = children;
    }
    return [...(node.marks ?? [])].reverse().reduce(mark, content);
  }
  let pos = 0;
  return (
    <MediaSessionProvider value={media}>
    <div
      data-slot="editor-read-only"
      className={cn(richTextClassName, className)}
    >
      {result.doc.content.map((node, i) => {
        const start = pos;
        pos += size(node);
        return <Fragment key={i}>{renderNode(node, start)}</Fragment>;
      })}
    </div>
    </MediaSessionProvider>
  );
}
