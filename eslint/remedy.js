// How the Kit rules offer a repair. One that changes nothing on screen is a
// plain `fix`. One that changes what people see or what the code does is a
// suggestion in the editor, so `eslint --fix` in a commit hook never makes it
// unasked; `revido upgrade` turns it into a fix with this setting.

export const UPGRADE_SETTING = "revido-kit/upgrade";

/** `{ fix }` during `revido upgrade`, otherwise a suggestion with this message. */
export function remedy(context, messageId, data, fix) {
  if (!fix) return {};
  return context.settings?.[UPGRADE_SETTING] ? { fix } : { suggest: [{ messageId, data, fix }] };
}
