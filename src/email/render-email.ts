/** The one Revido email layout: every email passes its content here and gets the same frame. */
import { emailPalette, type EmailPaletteColor } from "../generated/email";
import { emailBadge, emailMarkupToText, emailStack, type EmailBadge } from "./blocks";
import { emailHtml, hasEmailContent, safeEmailUrl, textOf, type EmailContent } from "./html";

export interface EmailProps {
  /** Used for the document title; pass the subject line. */
  subject: string;
  /** Shown after the subject in the inbox. Say what the reader would otherwise have to open the email for. */
  preheader?: string;
  /** Language of the copy. */
  lang?: string;
  /** What kind of email this is, at the end of the header: "New feedback". */
  label?: string;
  /** What it is about, over the title: the project or client. */
  context?: string | null;
  contextHref?: string | null;
  /**
   * The record's ID as the app shows it, for people and agents to look it up. Selectable text beside the context.
   * For internal readers only: leave it out of anything a client receives.
   */
  reference?: string | null;
  title: string;
  /** Who and when, under the title. */
  byline?: EmailContent;
  badge?: EmailBadge | null;
  /** Blocks in reading order. Empty ones are skipped. */
  body: readonly EmailContent[];
  /** Why the reader gets this email, and how to change that. */
  footer?: EmailContent;
  /** Name in the header. */
  brand?: string;
  /** Address of a 1×1 open-tracking image, only where the reader agreed to it. */
  trackingPixelUrl?: string | null;
}

const c = emailPalette.light;
const d = emailPalette.dark;
const FONT = "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif";
const MONO = "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace";

const dark = (selector: string, property: string, color: EmailPaletteColor) => `${selector}{${property}:${d[color]}!important}`;
const tones = [["info", "info"], ["success", "success"], ["warning", "warning"], ["danger", "destructive"]] as const;
const STYLES = [
  "@media (prefers-color-scheme:dark){",
  dark(".rk-page", "background-color", "background"),
  dark(".rk-card", "background-color", "background-raised"),
  dark(".rk-card", "border-color", "border"),
  dark(".rk-header", "background-color", "background-canvas"),
  dark(".rk-footer", "background-color", "background"),
  dark(".rk-line", "border-color", "border"),
  dark(".rk-image", "border-color", "border-strong"),
  dark(".rk-text", "color", "foreground"),
  dark(".rk-secondary", "color", "foreground-secondary"),
  dark(".rk-muted", "color", "foreground-tertiary"),
  dark(".rk-link", "color", "primary-text"),
  dark(".rk-button-quiet", "background-color", "background-raised"),
  dark(".rk-button-quiet", "border-color", "border-strong"),
  dark(".rk-button-quiet", "color", "foreground"),
  dark(".rk-tone-neutral", "color", "foreground-secondary"),
  dark(".rk-fill-neutral", "background-color", "background-sunken"),
  ...tones.flatMap(([tone, color]) => [dark(`.rk-tone-${tone}`, "color", color), dark(`.rk-fill-${tone}`, "background-color", `${color}-subtle`)]),
  "}",
  "@media (max-width:480px){.rk-page{padding:0!important}.rk-card{border-width:0!important;border-radius:0!important}.rk-pad{padding-left:20px!important;padding-right:20px!important}",
  ".rk-actions,.rk-actions tbody,.rk-actions tr,.rk-action{display:block!important;width:100%!important}.rk-action{padding:0 0 12px 0!important}.rk-action a{display:block!important}}",
].join("");

/** A complete HTML document, ready to send. */
export function renderEmail(props: EmailProps): string {
  const { subject, preheader, lang = "en", label, context, contextHref, reference, title, byline, badge, body, footer, brand = "Revido", trackingPixelUrl } = props;
  const pixel = safeEmailUrl(trackingPixelUrl);
  const heading = emailStack([
    (context || reference) && emailHtml`<p class="rk-secondary" style="margin: 0; font-size: 16px; line-height: 1.5; color: ${c["foreground-secondary"]}; overflow-wrap: anywhere;">${context && emailHtml`<strong class="rk-link" style="font-weight: 600; color: ${c["primary-text"]};">${safeEmailUrl(contextHref) ? emailHtml`<a href="${contextHref}" class="rk-link" style="color: ${c["primary-text"]}; text-decoration: none;">${context}</a>` : context}</strong>`}${context && reference && emailHtml`&nbsp; `}${reference && emailHtml`<span style="font-family: ${{ ...emailHtml``, value: MONO }}; font-size: 14px;">${reference}</span>`}</p>`,
    emailHtml`<h1 class="rk-text" style="margin: 0; font-size: 26px; line-height: 1.25; font-weight: 600; color: ${c.foreground}; overflow-wrap: anywhere;">${title}</h1>`,
    (hasEmailContent(byline) || badge) && emailHtml`<p class="rk-secondary" style="margin: 0; font-size: 15px; line-height: 1.7; color: ${c["foreground-secondary"]};">${byline}${hasEmailContent(byline) && badge && emailHtml`&nbsp; `}${badge && emailBadge(badge)}</p>`,
  ], 8);
  // The spaces after the preheader keep the inbox from filling the preview with the header and greeting.
  const preview = preheader && emailHtml`<div style="display: none; max-height: 0; overflow: hidden; opacity: 0; mso-hide: all;">${preheader}${{ ...emailHtml``, value: "&#847;&zwnj;&nbsp;".repeat(60) }}</div>`;

  return emailHtml`<!DOCTYPE html>
<html lang="${lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="light dark">
<meta name="supported-color-schemes" content="light dark">
<title>${subject}</title>
<style>${{ ...emailHtml``, value: STYLES }}</style>
</head>
<body class="rk-page" style="margin: 0; padding: 0; background-color: ${c.background}; font-family: ${{ ...emailHtml``, value: FONT }};">
${preview}
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
<tr><td align="center" class="rk-page" style="padding: 32px 16px; background-color: ${c.background};">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" class="rk-card" style="max-width: 600px; background-color: ${c["background-raised"]}; border: 1px solid ${c.border}; border-radius: 8px; border-collapse: separate; overflow: hidden; text-align: start;">
<tr><td class="rk-header rk-pad" style="padding: 18px 32px; background-color: ${c.foreground};"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"><tr><td style="font-size: 18px; line-height: 1.4; font-weight: 600; color: ${c["background-raised"]};">${brand}</td>${label && emailHtml`<td align="end" style="font-size: 14px; line-height: 1.4; color: ${d["foreground-secondary"]}; text-align: end;">${label}</td>`}</tr></table></td></tr>
<tr><td class="rk-pad" style="padding: 32px;">${emailStack([heading, ...body])}</td></tr>
${hasEmailContent(footer) && emailHtml`<tr><td class="rk-footer rk-line rk-pad rk-muted" style="padding: 20px 32px; border-top: 1px solid ${c.border}; background-color: ${c.background}; font-size: 13px; line-height: 1.6; color: ${c["foreground-tertiary"]};">${footer}</td></tr>`}
</table>
</td></tr>
</table>
${pixel && emailHtml`<img src="${pixel}" width="1" height="1" alt="" style="display: none;">`}
</body>
</html>`.value;
}

/** The same email as plain text, for the text alternative of the message. */
export function renderEmailText({ context, reference, title, byline, badge, body, footer }: EmailProps): string {
  return [
    [[context, reference].filter(Boolean).map(textOf).join(" · "), textOf(title), [emailMarkupToText(byline), badge?.label].filter(Boolean).map(textOf).join(" · ")].filter(Boolean).join("\n"),
    ...body.map(emailMarkupToText),
    emailMarkupToText(footer),
  ].filter(Boolean).join("\n\n");
}

