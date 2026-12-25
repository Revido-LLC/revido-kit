/**
 * Transactional email for Revido apps: one layout, a few blocks, no React and no dependencies.
 * To send an email, use this; to show an email someone received or sent, use `EmailMessage` from `@revido/kit`.
 * Every email should be `renderEmail({ … })` with these blocks; do not write email HTML in an app.
 */
export { emailColors, emailPalette, type EmailColor, type EmailPaletteColor } from "../generated/email";
export { emailHtml, escapeEmailText, safeEmailUrl, type EmailContent, type EmailHtml } from "./html";
export {
  emailActions, emailBadge, emailDetails, emailFallbackLink, emailImage, emailItems, emailLink, emailList, emailNotice, emailParagraphs,
  emailSection, emailStack, emailStats, emailText,
  type EmailAction, type EmailBadge, type EmailDetail, type EmailImage, type EmailItem, type EmailTextOptions, type EmailTone,
} from "./blocks";
export { renderEmail, renderEmailText, type EmailProps } from "./render-email";
