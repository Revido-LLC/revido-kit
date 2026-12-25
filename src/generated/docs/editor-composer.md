# EditorComposer

> Roomy conversation input with persisted resize, attachments and toolbar slots.

- Status: **beta**
- Category: Forms
- Import: `import { EditorComposer } from "@revido/kit/editor";`
- Live docs: https://kit.revido.co/components/editor-composer

Roomy conversation input with persisted resize, attachments and toolbar slots. Use for messages and comments; use Editor for document editing.

## When to use

- Use EditorComposer in Editor.

## When not to use

- Use Editor for the full pattern.

## Keyboard

- ⌘B / ⌘I / ⌘U / ⌘⇧S — formatting
- ⌘K — inline link field
- ⌘E — code
- ⌥F10 — focus the format bar
- / after whitespace or at a block start — insert a block; unmatched commands close the menu
- @ — search configured sources; # / [[ — dedicated triggers when configured
- @ type words and Ctrl+Shift+← / → — filter reference results when configured
- Arrow keys / Tab / Enter / Escape — navigate reference groups, choose or dismiss suggestions
- Composer Enter — send by default; submitShortcut chooses Enter, Cmd/Ctrl+Enter or none; Shift+Enter — new line
- Fixed toolbar arrows — move between controls; Tab — leave toolbar
- Resize handle ↑ / ↓ — 16px; Home / End — minimum / maximum

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `aria-label` (required) | `string` |  | Accessible name for the editor; provide it when the control needs a clear label. |
| `agent` | `EditorAgentConfig` |  | Opt into the mounted agent bridge for this app-authorized record field. |
| `attachAction` | `{ onFiles: (files: File[]) => void; accept?: string; multiple?: boolean; label?: string; isDisabled?: boolean; }` |  | Shows a Plus button in the footer that opens a file picker; `accept` is passed to the input. |
| `attachments` | `{ items: readonly AttachmentItem[]; onRemove?: ((id: string) => void); onRetry?: ((id: string) => void); }` |  | Files attached to the draft, shown above the editor. Removing one calls `onRemove`. |
| `className` | `string` |  | Placement only: width, position, flex/grid. Use parent gaps and owned padding; margins only for PageEdge/KanbanBoard breakouts. Use props for colour, type, spacing, size and shape. |
| `commentAnchors` | `{ anchors: { id: string; from: number; to: number; }[]; onCommentSelection?: ((anchor: { from: number; to: number; text: string; }) => void); onAnchorClick?:…` |  | Comment ranges and selection callbacks; provide them when the document supports anchored discussion. |
| `containerRef` | `Ref<HTMLDivElement>` |  | Ref to the composer shell element. `ref` itself reaches the editor handle. |
| `defaultMarkdown` | `string` |  | Initial Markdown for an uncontrolled editor; use it when no controlled value is supplied. |
| `dropLabel` | `string` | `"Drop files to attach"` | Polite drag overlay. Pass a translation for non-English UIs. |
| `elevation` | `"flat" \| "raised"` | `"flat"` | `raised` deepens the resting shadow for a full-page composer. |
| `extraSlashCommands` | `SlashCommand[]` |  | Additional app-specific slash commands; provide them to extend the editor command menu. |
| `footer` | `{ left?: ReactNode; right?: ReactNode; }` |  | Toolbar slots for model choice and context usage. |
| `hasDraft` | `boolean` | `false` | Keep the compact editor expanded for a draft outside the document. |
| `inputRules` | `boolean` |  | Override the profile's Markdown typing rules. |
| `isDisabled` | `boolean` |  | Disable editing and submission while retaining the textbox for assistive technology. |
| `maxHeight` | `number` | `480` | Maximum expanded editor height in CSS pixels. |
| `menuAnchorRef` | `RefObject<HTMLElement>` |  | Composer shell used as the top edge when a suggestion menu opens above it. |
| `menuPlacement` | `"auto" \| "top" \| "bottom"` |  | Preferred toolbar placement; choose top or bottom when automatic placement is unsuitable. |
| `minHeight` | `number` | `64` | Minimum expanded editor height in CSS pixels. |
| `onChange` | `((value: { json: RichDoc; markdown: string; }) => void)` |  | Receive both RichDoc JSON and Markdown after edits; use it to persist editor content. |
| `onOpenAttachment` | `((item: AttachmentItem) => void)` |  | Open a draft file in an application-owned preview. |
| `onPaste` | `((event: ClipboardEvent) => boolean \| void)` |  | Return true or preventDefault to handle paste; otherwise the profile policy runs. |
| `onSubmit` | `((event: KeyboardEvent) => void)` |  | Keyboard submission receives the original key event, including shiftKey. |
| `onUploadImage` | `MediaUploader` |  | Upload inserted images and return their URL; provide it when image insertion is enabled. |
| `onUploadVideo` | `MediaUploader` |  | Upload inserted videos and return their URL; provide it when video insertion is enabled. |
| `placeholder` | `string` |  | Hint shown before a value is entered; use it to suggest the expected editor input. |
| `profile` | `EditorProfileInput` |  | Built-in channel or custom allowlists. Omit for the complete editor vocabulary. |
| `readOnly` | `boolean` |  | Prevent editing the editor while keeping its content visible; use it for view-only contexts. |
| `resizeLabel` | `string` | `"Resize composer"` | Resize handle name. Pass a translation for non-English UIs. |
| `resolveMediaSrc` | `MediaSrcResolver` |  | Overrides the provider's display resolver without changing saved media identities. |
| `sendAction` | `{ onPress: () => void; isDisabled?: boolean; loading?: boolean; label?: string; describedBy?: string; }` |  | Send action. The button also calls `onSubmit` when this is omitted. |
| `sendLabel` | `string` | `"Send comment"` | Accessible send name. Pass a translation for non-English UIs. |
| `size` | `"default" \| "compact"` | `"default"` | Compact uses smaller padding and a 28px send button. |
| `slashCommands` | `boolean` | `true` | Keep the built-in formatting / menu in editors that use it. |
| `sources` | `ReferenceSource<unknown>[]` |  | Extends EditorProvider sources, overriding an existing source with the same id. |
| `stopAction` | `{ onPress: () => void; isDisabled?: boolean; label?: string; }` |  | Replaces the send button while a response can be stopped. Takes precedence over `sendAction`. Remove it when there is nothing to stop. |
| `storageKey` | `string` |  | Persists a resized editor height under this key. |
| `submitOnModEnter` | `boolean` |  | Legacy option: also submit on Cmd/Ctrl+Enter. submitShortcut takes precedence. Default false. |
| `submitShortcut` | `"enter" \| "mod-enter" \| "none"` |  | Explicit composer shortcut. Shift+Enter always inserts a newline; Mod+Shift+Enter also submits in mod-enter mode. |
| `templateHeadings` | `readonly TemplateHeading[]` |  | Create-only template headings: protect their text and show a guidance line under each. Read at mount. |
| `textboxAttributes` | `Record<string, string>` |  | Extra DOM attributes on the textbox; Kit owns role, label, multiline and disabled state. |
| `textboxClassName` | `string` |  | Applied to the contenteditable textbox; className continues to style the surface. |
| `toolbar` | `boolean` |  | Show a fixed, keyboard-accessible formatting toolbar. Default false. |
| `triggerMenus` | `Record<string, ReferenceTriggerMenu>` |  | Menu copy and optional type filters, keyed by trigger character. |
| `value` | `RichDoc` |  | Controlled RichDoc content; provide it when the application owns document state. |
| `variant` | `"inline" \| "document" \| "composer"` |  | Visual treatment for the editor; choose the variant that matches its context and emphasis. |

## Examples

### Composer with mentions

Type a comment and use @ to mention people or link records. Send runs a local example action.

Runnable example

```tsx
"use client";

import { useRef, useState } from "react";
import { EditorComposer, type EditorHandle, type ReferenceSource } from "@revido/kit/editor";

const people = [{ id: "ana", label: "Ana Torres" }, { id: "marco", label: "Marco Silva" }];
const sources: ReferenceSource[] = [{
  id: "user",
  label: "People",
  search: async (query, { signal }) => {
    signal.throwIfAborted();
    return people.filter(person => person.label.toLowerCase().includes(query.toLowerCase()));
  },
}];

export default function ProjectComment() {
  const editor = useRef<EditorHandle>(null);
  const [sent, setSent] = useState("");
  const send = () => setSent(editor.current?.getText().trim() ?? "");
  return (
    <div className="flex w-full max-w-(--size-step-160) flex-col gap-3">
      <EditorComposer ref={editor} aria-label="Project comment"
        placeholder="Write a comment. Type @ to mention someone." sources={sources}
        submitShortcut="mod-enter" onSubmit={send} sendAction={{ onPress: send }} />
      {sent && <p role="status" className="text-body text-foreground-secondary">Sent in this demo. {sent}</p>}
    </div>
  );
}
```

## Tokens

- `--foreground` — Role: primary text tier on page, raised and overlay surfaces. Primary text and icons. (oklch(0.165 0.005 75) / dark oklch(0.95 0.0029 75))
- `--foreground-secondary` — Secondary text: labels, metadata that still matters. AA on every surface. (oklch(0.4 0.0077 75) / dark oklch(0.85 0.0047 75))
- `--foreground-tertiary` — Tertiary text: timestamps, IDs, helper text. AA on every surface. (oklch(0.5 0.008 75) / dark oklch(0.72 0.0066 75))
- `--background-raised` — Cards and raised panels. Light: lifted by shadow-card. Dark: lifted by lightness + border. (oklch(1 0 75) / dark oklch(0.225 0.0059 75))
- `--background-sunken` — Recessed areas inside a surface: table headers, wells, code blocks. (oklch(0.95 0.0029 75) / dark oklch(0.145 0.0046 75))
- `--muted` — Role: quiet inset fill tier, visible on raised cards. Muted neutral fill for chips, tracks and placeholders. Dark: one step above cards, so it shows on them. (oklch(0.95 0.0029 75) / dark oklch(0.27 0.0065 75))
- `--background-hover` — Hover state layer for rows, menu items and ghost controls. Translucent: stacks on any surface. (oklch(0.13 0.0044 75 / 6%) / dark oklch(1 0 75 / 8%))
- `--primary-subtle` — Tinted accent background (badges, highlights). (oklch(0.548 0.205 269.41 / 10%) / dark oklch(0.548 0.205 269.41 / 20%))
- `--primary-text` — Role: brand text on page and raised surface tiers. Accent-coloured text and links on surfaces (AA). (oklch(0.48 0.2065 269.41) / dark oklch(0.79 0.1055 269.41))
- `--border` — Role: default separator tier across surfaces. Default hairline: dividers, card and input borders. (oklch(0.13 0.0044 75 / 9%) / dark oklch(1 0 75 / 8%))
- `--border-subtle` — Quiet separators inside a surface. (oklch(0.13 0.0044 75 / 6%) / dark oklch(1 0 75 / 5.5%))
- `--radius-control` — Inputs, selects, menus items and other non-button controls. (0.375rem)
- `--warning-subtle` — Soft warning tint for badges, callouts and the soft-tint chip. (oklch(0.6 0.13 70 / 10%) / dark oklch(0.65 0.1408 70 / 18%))
- `--radius-card` — Cards and panels. (0.5rem)
- `--shadow-popover` — Menus, popovers, tooltips. (0 2px 4px 0px oklch(0.25 0.02 75 / 6%), 0 8px 24px -4px oklch(0.25 0.02 75 / 14%) / dark 0 0 0 1px oklch(1 0 0 / 6%), 0 8px 24px -4px oklch(0 0 0 / 50%))

## Related

- [Popover](https://kit.revido.co/components/popover.md)
- [Toolbar](https://kit.revido.co/components/toolbar.md)
- [TextField](https://kit.revido.co/components/text-field.md)
- [Menu](https://kit.revido.co/components/menu.md)
- [Avatar](https://kit.revido.co/components/avatar.md)
- [Badge](https://kit.revido.co/components/badge.md)
- [Switch](https://kit.revido.co/components/switch.md)

## Agent readiness

- Readiness: **composable**
- Manifest import: `import { manifest, getComponent } from "@revido/kit/manifest";`
- Component entry: `@revido/kit/editor`

### Props schema

```json
{
  "type": "object",
  "properties": {
    "footer": {
      "type": "object",
      "properties": {
        "left": {
          "x-kit": "node"
        },
        "right": {
          "x-kit": "node"
        }
      },
      "additionalProperties": false,
      "description": "Toolbar slots for model choice and context usage."
    },
    "sendAction": {
      "type": "object",
      "properties": {
        "isDisabled": {
          "type": "boolean"
        },
        "loading": {
          "type": "boolean"
        },
        "label": {
          "type": "string"
        },
        "describedBy": {
          "type": "string"
        }
      },
      "additionalProperties": false,
      "description": "Send action. The button also calls `onSubmit` when this is omitted."
    },
    "stopAction": {
      "type": "object",
      "properties": {
        "isDisabled": {
          "type": "boolean"
        },
        "label": {
          "type": "string"
        }
      },
      "additionalProperties": false,
      "description": "Replaces the send button while a response can be stopped.\nTakes precedence over `sendAction`. Remove it when there is nothing to stop."
    },
    "attachments": {
      "type": "object",
      "properties": {
        "items": {
          "type": "array",
          "items": {
            "type": "object",
            "properties": {
              "id": {
                "type": "string",
                "description": "Stable identity for list actions."
              },
              "name": {
                "type": "string",
                "description": "File name shown in the chip."
              },
              "type": {
                "type": "string",
                "description": "MIME type, used for the icon and the accessible description."
              },
              "size": {
                "type": "number",
                "description": "Bytes."
              },
              "status": {
                "type": "string",
                "enum": [
                  "uploading",
                  "ready",
                  "error"
                ],
                "description": "`uploading` shows progress; `error` shows `error` text and a retry if `onRetry` is given."
              },
              "progress": {
                "type": "number",
                "description": "0–100 while uploading."
              },
              "error": {
                "type": "string",
                "description": "Explanation of an upload failure."
              },
              "href": {
                "type": "string",
                "description": "Optional link to open or download the file (sent messages)."
              },
              "previewUrl": {
                "type": "string",
                "description": "Optional image preview URL for a sent card or composer chip."
              }
            },
            "required": [
              "id",
              "name",
              "type",
              "size"
            ],
            "additionalProperties": false
          },
          "description": "Files in display order."
        }
      },
      "required": [
        "items"
      ],
      "additionalProperties": false,
      "description": "Files attached to the draft, shown above the editor. Removing one calls `onRemove`."
    },
    "attachAction": {
      "type": "object",
      "properties": {
        "accept": {
          "type": "string",
          "description": "Native file picker filter."
        },
        "multiple": {
          "type": "boolean",
          "description": "Allow several picker files."
        },
        "label": {
          "type": "string",
          "description": "Accessible name. Pass a translation for non-English UIs."
        },
        "isDisabled": {
          "type": "boolean",
          "description": "Disable file selection, paste and drop handling."
        }
      },
      "additionalProperties": false,
      "description": "Shows a Plus button in the footer that opens a file picker; `accept` is passed to the input."
    },
    "size": {
      "type": "string",
      "enum": [
        "default",
        "compact"
      ],
      "description": "Compact uses smaller padding and a 28px send button.",
      "default": "default"
    },
    "elevation": {
      "type": "string",
      "enum": [
        "flat",
        "raised"
      ],
      "description": "`raised` deepens the resting shadow for a full-page composer.",
      "default": "flat"
    },
    "hasDraft": {
      "type": "boolean",
      "description": "Keep the compact editor expanded for a draft outside the document.",
      "default": false
    },
    "storageKey": {
      "type": "string",
      "description": "Persists a resized editor height under this key."
    },
    "minHeight": {
      "type": "number",
      "description": "Minimum expanded editor height in CSS pixels.",
      "default": 64
    },
    "maxHeight": {
      "type": "number",
      "description": "Maximum expanded editor height in CSS pixels.",
      "default": 480
    },
    "sendLabel": {
      "type": "string",
      "description": "Accessible send name. Pass a translation for non-English UIs.",
      "default": "Send comment"
    },
    "dropLabel": {
      "type": "string",
      "description": "Polite drag overlay. Pass a translation for non-English UIs.",
      "default": "Drop files to attach"
    },
    "resizeLabel": {
      "type": "string",
      "description": "Resize handle name. Pass a translation for non-English UIs.",
      "default": "Resize composer"
    },
    "containerRef": {
      "x-kit-unsupported": "React refs point to mounted objects; wire them in the app.",
      "description": "Ref to the composer shell element. `ref` itself reaches the editor handle."
    },
    "value": {
      "$schema": "http://json-schema.org/draft-07/schema#",
      "type": "object",
      "required": [
        "type",
        "content"
      ],
      "additionalProperties": false,
      "properties": {
        "type": {
          "const": "doc"
        },
        "attrs": {
          "type": "object",
          "properties": {},
          "additionalProperties": true
        },
        "content": {
          "$ref": "#/definitions/shared1"
        },
        "marks": {
          "type": "array",
          "items": {
            "$ref": "#/definitions/scope1mark"
          }
        }
      },
      "x-kit-codec": "richDoc"
    },
    "defaultMarkdown": {
      "type": "string",
      "description": "Initial Markdown for an uncontrolled editor; use it when no controlled value is supplied."
    },
    "variant": {
      "type": "string",
      "enum": [
        "inline",
        "document",
        "composer"
      ],
      "description": "Visual treatment for the editor; choose the variant that matches its context and emphasis."
    },
    "readOnly": {
      "type": "boolean",
      "description": "Prevent editing the editor while keeping its content visible; use it for view-only contexts."
    },
    "placeholder": {
      "type": "string",
      "description": "Hint shown before a value is entered; use it to suggest the expected editor input."
    },
    "templateHeadings": {
      "anyOf": [
        {
          "type": "array",
          "items": {
            "type": "object",
            "properties": {
              "heading": {
                "type": "string"
              },
              "prompt": {
                "anyOf": [
                  {
                    "type": "string"
                  },
                  {
                    "type": "null"
                  }
                ]
              }
            },
            "required": [
              "heading"
            ],
            "additionalProperties": false
          }
        },
        {
          "type": "null"
        }
      ],
      "description": "Create-only template headings: protect their text and show a guidance line under each. Read at mount."
    },
    "sources": {
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "id": {
            "type": "string"
          },
          "label": {
            "type": "string"
          },
          "trigger": {
            "anyOf": [
              {
                "type": "string"
              },
              {
                "type": "boolean",
                "const": false
              }
            ],
            "description": "`false`: never offered in a menu; the source only resolves chips already saved with its id (for example a renamed type)."
          },
          "icon": {
            "x-kit": "node"
          },
          "search": {
            "$ref": "#/definitions/shared3"
          },
          "canOpen": {
            "x-kit-unsupported": "Function/render prop requires application code; it is not a literal or binding.",
            "description": "Override the menu's opening rule for this source."
          },
          "renderItem": {
            "$ref": "#/definitions/shared3"
          },
          "renderChip": {
            "$ref": "#/definitions/shared3"
          },
          "renderPreview": {
            "x-kit-unsupported": "Function/render prop requires application code; it is not a literal or binding.",
            "description": "Optional context shown in a popover when a reader activates this reference. Return null to use the usual link or label."
          },
          "href": {
            "$ref": "#/definitions/shared3"
          },
          "toMarkdown": {
            "$ref": "#/definitions/shared3"
          }
        },
        "required": [
          "id",
          "label",
          "search"
        ],
        "additionalProperties": false
      },
      "description": "Extends EditorProvider sources, overriding an existing source with the same id."
    },
    "triggerMenus": {
      "type": "object",
      "properties": {},
      "additionalProperties": {
        "type": "object",
        "properties": {
          "label": {
            "type": "string"
          },
          "loadingLabel": {
            "type": "string"
          },
          "errorLabel": {
            "type": "string"
          },
          "emptyAction": {
            "type": "object",
            "properties": {
              "label": {
                "type": "string"
              },
              "href": {
                "type": "string"
              }
            },
            "required": [
              "label"
            ],
            "additionalProperties": false,
            "description": "A selectable row for an empty catalogue, such as an admin setup link."
          },
          "footer": {
            "x-kit": "node"
          },
          "filters": {
            "type": "array",
            "items": {
              "type": "object",
              "properties": {
                "id": {
                  "type": "string"
                },
                "label": {
                  "type": "string"
                },
                "sourceIds": {
                  "type": "array",
                  "items": {
                    "type": "string"
                  },
                  "description": "Source ids included in this filter. An aggregate source receives these as ctx.types."
                },
                "typeWords": {
                  "type": "array",
                  "items": {
                    "type": "string"
                  }
                }
              },
              "required": [
                "id",
                "label",
                "sourceIds"
              ],
              "additionalProperties": false
            }
          }
        },
        "required": [
          "label"
        ],
        "additionalProperties": false
      },
      "description": "Menu copy and optional type filters, keyed by trigger character."
    },
    "menuPlacement": {
      "type": "string",
      "enum": [
        "auto",
        "top",
        "bottom"
      ],
      "description": "Preferred toolbar placement; choose top or bottom when automatic placement is unsuitable."
    },
    "menuAnchorRef": {
      "x-kit-unsupported": "React refs point to mounted objects; wire them in the app.",
      "description": "Composer shell used as the top edge when a suggestion menu opens above it."
    },
    "slashCommands": {
      "type": "boolean",
      "description": "Keep the built-in formatting / menu in editors that use it.",
      "default": true
    },
    "commentAnchors": {
      "type": "object",
      "properties": {
        "anchors": {
          "type": "array",
          "items": {
            "type": "object",
            "properties": {
              "id": {
                "type": "string"
              },
              "from": {
                "type": "number"
              },
              "to": {
                "type": "number"
              }
            },
            "required": [
              "id",
              "from",
              "to"
            ],
            "additionalProperties": false
          }
        }
      },
      "required": [
        "anchors"
      ],
      "additionalProperties": false,
      "description": "Comment ranges and selection callbacks; provide them when the document supports anchored discussion."
    },
    "resolveMediaSrc": {
      "x-kit-unsupported": "Function/render prop requires application code; it is not a literal or binding.",
      "description": "Overrides the provider's display resolver without changing saved media identities."
    },
    "extraSlashCommands": {
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "id": {
            "type": "string"
          },
          "label": {
            "type": "string"
          },
          "keywords": {
            "type": "array",
            "items": {
              "type": "string"
            }
          },
          "icon": {
            "x-kit": "node"
          },
          "hint": {
            "type": "string",
            "description": "One-line explanation shown below the command label."
          },
          "shortcut": {
            "type": "string",
            "description": "Markdown insertion shortcut, displayed as a keycap."
          },
          "section": {
            "type": "string",
            "enum": [
              "Basic blocks",
              "Lists",
              "Other"
            ],
            "description": "Consumer commands join Other by default."
          },
          "run": {
            "$ref": "#/definitions/shared3"
          }
        },
        "required": [
          "id",
          "label",
          "run"
        ],
        "additionalProperties": false
      },
      "description": "Additional app-specific slash commands; provide them to extend the editor command menu."
    },
    "submitShortcut": {
      "type": "string",
      "enum": [
        "enter",
        "mod-enter",
        "none"
      ],
      "description": "Explicit composer shortcut. Shift+Enter always inserts a newline; Mod+Shift+Enter also submits in mod-enter mode."
    },
    "profile": {
      "anyOf": [
        {
          "type": "string",
          "enum": [
            "email",
            "whatsapp",
            "whatsapp-markup-literal"
          ]
        },
        {
          "type": "object",
          "properties": {
            "allowedMarks": {
              "type": "array",
              "items": {
                "type": "string"
              }
            },
            "allowedNodes": {
              "type": "array",
              "items": {
                "type": "string"
              }
            },
            "inputRules": {
              "type": "boolean",
              "description": "Markdown-style typing rules. Defaults to true."
            },
            "pasteRules": {
              "type": "boolean",
              "description": "Automatic paste formatting. Defaults to inputRules."
            },
            "alignment": {
              "type": "boolean",
              "description": "Paragraph alignment controls and attributes. Defaults to true for custom profiles."
            }
          },
          "additionalProperties": false
        }
      ],
      "description": "Built-in channel or custom allowlists. Omit for the complete editor vocabulary."
    },
    "inputRules": {
      "type": "boolean",
      "description": "Override the profile's Markdown typing rules."
    },
    "toolbar": {
      "type": "boolean",
      "description": "Show a fixed, keyboard-accessible formatting toolbar. Default false."
    },
    "isDisabled": {
      "type": "boolean",
      "description": "Disable editing and submission while retaining the textbox for assistive technology."
    },
    "textboxClassName": {
      "type": "string",
      "description": "Applied to the contenteditable textbox; className continues to style the surface."
    },
    "textboxAttributes": {
      "type": "object",
      "properties": {},
      "additionalProperties": {
        "type": "string"
      },
      "description": "Extra DOM attributes on the textbox; Kit owns role, label, multiline and disabled state."
    },
    "submitOnModEnter": {
      "type": "boolean",
      "description": "Legacy option: also submit on Cmd/Ctrl+Enter. submitShortcut takes precedence. Default false."
    },
    "agent": {
      "type": "object",
      "properties": {
        "instanceId": {
          "type": "string"
        },
        "target": {
          "type": "object",
          "properties": {
            "record": {
              "type": "object",
              "properties": {
                "type": {
                  "type": "string"
                },
                "id": {
                  "type": "string"
                }
              },
              "required": [
                "type",
                "id"
              ],
              "additionalProperties": false
            },
            "field": {
              "type": "string"
            }
          },
          "required": [
            "record"
          ],
          "additionalProperties": false
        },
        "reviewer": {
          "type": "object",
          "properties": {
            "kind": {
              "type": "string",
              "enum": [
                "agent",
                "user"
              ]
            },
            "id": {
              "type": "string"
            },
            "name": {
              "type": "string"
            }
          },
          "required": [
            "kind",
            "id",
            "name"
          ],
          "additionalProperties": false,
          "description": "The app provides the real person who can accept or reject an agent edit."
        }
      },
      "required": [
        "instanceId",
        "target",
        "reviewer"
      ],
      "additionalProperties": false,
      "description": "Opt into the mounted agent bridge for this app-authorized record field."
    },
    "className": {
      "type": "string",
      "description": "Placement only: width, position, flex/grid. Use parent gaps and owned padding; margins only for PageEdge/KanbanBoard breakouts. Use props for colour, type, spacing, size and shape."
    }
  },
  "additionalProperties": false,
  "x-kit-aria": true,
  "patternProperties": {
    "^aria-(label)$": {
      "type": "string"
    }
  },
  "required": [
    "aria-label"
  ],
  "definitions": {
    "shared2": {
      "anyOf": [
        {
          "$ref": "#/definitions/scope1paragraph"
        },
        {
          "$ref": "#/definitions/scope1heading"
        },
        {
          "$ref": "#/definitions/scope1blockquote"
        },
        {
          "$ref": "#/definitions/scope1bulletList"
        },
        {
          "$ref": "#/definitions/scope1orderedList"
        },
        {
          "$ref": "#/definitions/scope1taskList"
        },
        {
          "$ref": "#/definitions/scope1codeBlock"
        },
        {
          "$ref": "#/definitions/scope1horizontalRule"
        },
        {
          "$ref": "#/definitions/scope1table"
        },
        {
          "$ref": "#/definitions/scope1video"
        }
      ]
    },
    "shared1": {
      "type": "array",
      "items": {
        "$ref": "#/definitions/shared2"
      }
    },
    "shared3": {
      "x-kit-unsupported": "Function/render prop requires application code; it is not a literal or binding."
    },
    "shared4": {
      "type": "object",
      "properties": {
        "blockId": {
          "type": "string"
        }
      },
      "additionalProperties": true
    },
    "shared6": {
      "anyOf": [
        {
          "$ref": "#/definitions/scope1text"
        },
        {
          "$ref": "#/definitions/scope1hardBreak"
        },
        {
          "$ref": "#/definitions/scope1reference"
        },
        {
          "$ref": "#/definitions/scope1image"
        }
      ]
    },
    "shared5": {
      "type": "array",
      "items": {
        "$ref": "#/definitions/shared6"
      }
    },
    "scope1paragraph": {
      "type": "object",
      "required": [
        "type"
      ],
      "additionalProperties": false,
      "properties": {
        "type": {
          "const": "paragraph"
        },
        "attrs": {
          "$ref": "#/definitions/shared4"
        },
        "content": {
          "$ref": "#/definitions/shared5"
        },
        "marks": {
          "type": "array",
          "items": {
            "$ref": "#/definitions/scope1mark"
          }
        }
      }
    },
    "scope1text": {
      "type": "object",
      "required": [
        "type",
        "text"
      ],
      "additionalProperties": false,
      "properties": {
        "type": {
          "const": "text"
        },
        "text": {
          "type": "string",
          "minLength": 1
        },
        "attrs": {
          "type": "object",
          "properties": {},
          "additionalProperties": true
        },
        "marks": {
          "type": "array",
          "items": {
            "$ref": "#/definitions/scope1mark"
          }
        }
      }
    },
    "scope1heading": {
      "type": "object",
      "required": [
        "type"
      ],
      "additionalProperties": false,
      "properties": {
        "type": {
          "const": "heading"
        },
        "attrs": {
          "type": "object",
          "properties": {
            "blockId": {
              "type": "string"
            },
            "level": {
              "type": "integer",
              "enum": [
                1,
                2,
                3,
                4,
                5,
                6
              ]
            }
          },
          "additionalProperties": true
        },
        "content": {
          "$ref": "#/definitions/shared5"
        },
        "marks": {
          "type": "array",
          "items": {
            "$ref": "#/definitions/scope1mark"
          }
        }
      }
    },
    "shared7": {
      "type": "object",
      "required": [
        "type"
      ],
      "additionalProperties": false,
      "properties": {
        "type": {
          "type": "string"
        },
        "attrs": {
          "$ref": "#/definitions/shared4"
        },
        "content": {
          "$ref": "#/definitions/shared1"
        },
        "marks": {
          "type": "array",
          "items": {
            "$ref": "#/definitions/scope1mark"
          }
        }
      }
    },
    "scope1blockquote": {
      "allOf": [
        {
          "$ref": "#/definitions/shared7"
        },
        {
          "type": "object",
          "properties": {
            "type": {
              "const": "blockquote"
            }
          },
          "additionalProperties": true
        }
      ]
    },
    "scope1bulletList": {
      "type": "object",
      "required": [
        "type"
      ],
      "additionalProperties": false,
      "properties": {
        "type": {
          "const": "bulletList"
        },
        "attrs": {
          "$ref": "#/definitions/shared4"
        },
        "content": {
          "type": "array",
          "items": {
            "anyOf": [
              {
                "$ref": "#/definitions/scope1listItem"
              }
            ]
          }
        },
        "marks": {
          "type": "array",
          "items": {
            "$ref": "#/definitions/scope1mark"
          }
        }
      }
    },
    "scope1orderedList": {
      "type": "object",
      "required": [
        "type"
      ],
      "additionalProperties": false,
      "properties": {
        "type": {
          "const": "orderedList"
        },
        "attrs": {
          "$ref": "#/definitions/shared4"
        },
        "content": {
          "type": "array",
          "items": {
            "anyOf": [
              {
                "$ref": "#/definitions/scope1listItem"
              }
            ]
          }
        },
        "marks": {
          "type": "array",
          "items": {
            "$ref": "#/definitions/scope1mark"
          }
        }
      }
    },
    "scope1listItem": {
      "allOf": [
        {
          "$ref": "#/definitions/shared7"
        },
        {
          "type": "object",
          "properties": {
            "type": {
              "const": "listItem"
            }
          },
          "additionalProperties": true
        }
      ]
    },
    "scope1taskList": {
      "type": "object",
      "required": [
        "type"
      ],
      "additionalProperties": false,
      "properties": {
        "type": {
          "const": "taskList"
        },
        "attrs": {
          "$ref": "#/definitions/shared4"
        },
        "content": {
          "type": "array",
          "items": {
            "anyOf": [
              {
                "$ref": "#/definitions/scope1taskItem"
              }
            ]
          }
        },
        "marks": {
          "type": "array",
          "items": {
            "$ref": "#/definitions/scope1mark"
          }
        }
      }
    },
    "scope1taskItem": {
      "allOf": [
        {
          "$ref": "#/definitions/shared7"
        },
        {
          "type": "object",
          "properties": {
            "type": {
              "const": "taskItem"
            }
          },
          "additionalProperties": true
        }
      ]
    },
    "scope1codeBlock": {
      "type": "object",
      "required": [
        "type"
      ],
      "additionalProperties": false,
      "properties": {
        "type": {
          "const": "codeBlock"
        },
        "attrs": {
          "$ref": "#/definitions/shared4"
        },
        "content": {
          "type": "array",
          "items": {
            "anyOf": [
              {
                "$ref": "#/definitions/scope1text"
              }
            ]
          }
        },
        "marks": {
          "type": "array",
          "items": {
            "$ref": "#/definitions/scope1mark"
          }
        }
      }
    },
    "scope1hardBreak": {
      "type": "object",
      "required": [
        "type"
      ],
      "additionalProperties": false,
      "properties": {
        "type": {
          "const": "hardBreak"
        },
        "attrs": {
          "type": "object",
          "properties": {},
          "additionalProperties": true
        },
        "marks": {
          "type": "array",
          "items": {
            "$ref": "#/definitions/scope1mark"
          }
        }
      }
    },
    "scope1horizontalRule": {
      "type": "object",
      "required": [
        "type"
      ],
      "additionalProperties": false,
      "properties": {
        "type": {
          "const": "horizontalRule"
        },
        "attrs": {
          "$ref": "#/definitions/shared4"
        },
        "marks": {
          "type": "array",
          "items": {
            "$ref": "#/definitions/scope1mark"
          }
        }
      }
    },
    "scope1image": {
      "type": "object",
      "required": [
        "type"
      ],
      "additionalProperties": false,
      "properties": {
        "type": {
          "const": "image"
        },
        "attrs": {
          "type": "object",
          "properties": {
            "src": {
              "type": "string"
            },
            "width": {
              "type": "number"
            },
            "height": {
              "type": "number"
            }
          },
          "additionalProperties": true
        },
        "marks": {
          "type": "array",
          "items": {
            "$ref": "#/definitions/scope1mark"
          }
        }
      }
    },
    "scope1reference": {
      "type": "object",
      "required": [
        "type"
      ],
      "additionalProperties": false,
      "properties": {
        "type": {
          "const": "reference"
        },
        "attrs": {
          "type": "object",
          "properties": {
            "type": {
              "type": "string"
            },
            "id": {
              "type": "string"
            },
            "label": {
              "type": "string"
            }
          },
          "additionalProperties": true
        },
        "marks": {
          "type": "array",
          "items": {
            "$ref": "#/definitions/scope1mark"
          }
        }
      }
    },
    "scope1video": {
      "type": "object",
      "required": [
        "type"
      ],
      "additionalProperties": false,
      "properties": {
        "type": {
          "const": "video"
        },
        "attrs": {
          "type": "object",
          "properties": {
            "blockId": {
              "type": "string"
            },
            "src": {
              "type": "string"
            },
            "width": {
              "type": "number"
            },
            "height": {
              "type": "number"
            }
          },
          "additionalProperties": true
        },
        "marks": {
          "type": "array",
          "items": {
            "$ref": "#/definitions/scope1mark"
          }
        }
      }
    },
    "scope1table": {
      "type": "object",
      "required": [
        "type"
      ],
      "additionalProperties": false,
      "properties": {
        "type": {
          "const": "table"
        },
        "attrs": {
          "$ref": "#/definitions/shared4"
        },
        "content": {
          "type": "array",
          "items": {
            "anyOf": [
              {
                "$ref": "#/definitions/scope1tableRow"
              }
            ]
          }
        },
        "marks": {
          "type": "array",
          "items": {
            "$ref": "#/definitions/scope1mark"
          }
        }
      }
    },
    "scope1tableRow": {
      "type": "object",
      "required": [
        "type"
      ],
      "additionalProperties": false,
      "properties": {
        "type": {
          "const": "tableRow"
        },
        "attrs": {
          "$ref": "#/definitions/shared4"
        },
        "content": {
          "type": "array",
          "items": {
            "anyOf": [
              {
                "$ref": "#/definitions/scope1tableHeader"
              },
              {
                "$ref": "#/definitions/scope1tableCell"
              }
            ]
          }
        },
        "marks": {
          "type": "array",
          "items": {
            "$ref": "#/definitions/scope1mark"
          }
        }
      }
    },
    "scope1tableHeader": {
      "allOf": [
        {
          "$ref": "#/definitions/shared7"
        },
        {
          "type": "object",
          "properties": {
            "type": {
              "const": "tableHeader"
            }
          },
          "additionalProperties": true
        }
      ]
    },
    "scope1tableCell": {
      "allOf": [
        {
          "$ref": "#/definitions/shared7"
        },
        {
          "type": "object",
          "properties": {
            "type": {
              "const": "tableCell"
            }
          },
          "additionalProperties": true
        }
      ]
    },
    "scope1mark": {
      "type": "object",
      "required": [
        "type"
      ],
      "additionalProperties": false,
      "properties": {
        "type": {
          "type": "string",
          "enum": [
            "bold",
            "italic",
            "underline",
            "strike",
            "code",
            "link",
            "highlight",
            "commentAnchor",
            "textStyle"
          ]
        },
        "attrs": {
          "type": "object",
          "additionalProperties": true
        }
      }
    }
  }
}
```

### Events

```json
[
  {
    "name": "onOpenAttachment",
    "payload": {
      "type": "object",
      "properties": {
        "id": {
          "type": "string",
          "description": "Stable identity for list actions."
        },
        "name": {
          "type": "string",
          "description": "File name shown in the chip."
        },
        "type": {
          "type": "string",
          "description": "MIME type, used for the icon and the accessible description."
        },
        "size": {
          "type": "number",
          "description": "Bytes."
        },
        "status": {
          "type": "string",
          "enum": [
            "uploading",
            "ready",
            "error"
          ],
          "description": "`uploading` shows progress; `error` shows `error` text and a retry if `onRetry` is given."
        },
        "progress": {
          "type": "number",
          "description": "0–100 while uploading."
        },
        "error": {
          "type": "string",
          "description": "Explanation of an upload failure."
        },
        "href": {
          "type": "string",
          "description": "Optional link to open or download the file (sent messages)."
        },
        "previewUrl": {
          "type": "string",
          "description": "Optional image preview URL for a sent card or composer chip."
        }
      },
      "required": [
        "id",
        "name",
        "type",
        "size"
      ],
      "additionalProperties": false
    }
  },
  {
    "name": "onChange",
    "payload": {
      "type": "object",
      "properties": {
        "json": {
          "type": "object",
          "properties": {
            "type": {
              "type": "string",
              "const": "doc"
            },
            "content": {
              "type": "array",
              "items": {
                "type": "object",
                "properties": {
                  "type": {
                    "type": "string"
                  },
                  "attrs": {
                    "type": "object",
                    "properties": {},
                    "additionalProperties": {
                      "x-kit-unsupported": "unknown has no JSON value contract."
                    }
                  },
                  "content": {
                    "x-kit-unsupported": "Recursive type requires a bounded app schema."
                  },
                  "text": {
                    "type": "string"
                  },
                  "marks": {
                    "type": "array",
                    "items": {
                      "type": "object",
                      "properties": {
                        "type": {
                          "type": "string"
                        },
                        "attrs": {
                          "type": "object",
                          "properties": {},
                          "additionalProperties": {
                            "x-kit-unsupported": "unknown has no JSON value contract."
                          }
                        }
                      },
                      "required": [
                        "type"
                      ],
                      "additionalProperties": false
                    }
                  }
                },
                "required": [
                  "type"
                ],
                "additionalProperties": false
              }
            }
          },
          "required": [
            "type",
            "content"
          ],
          "additionalProperties": false
        },
        "markdown": {
          "type": "string"
        }
      },
      "required": [
        "json",
        "markdown"
      ],
      "additionalProperties": false
    }
  },
  {
    "name": "onUploadImage",
    "payload": {
      "type": "object",
      "properties": {
        "file": {
          "x-kit-unsupported": "File is a runtime object, not a JSON object."
        },
        "ctx": {
          "x-kit-unsupported": "{ onProgress: (progress: number) => void; } has no expressible JSON fields."
        }
      },
      "required": [
        "file",
        "ctx"
      ],
      "additionalProperties": false
    }
  },
  {
    "name": "onUploadVideo",
    "payload": {
      "type": "object",
      "properties": {
        "file": {
          "x-kit-unsupported": "File is a runtime object, not a JSON object."
        },
        "ctx": {
          "x-kit-unsupported": "{ onProgress: (progress: number) => void; } has no expressible JSON fields."
        }
      },
      "required": [
        "file",
        "ctx"
      ],
      "additionalProperties": false
    }
  },
  {
    "name": "onSubmit",
    "payload": {
      "x-kit-unsupported": "KeyboardEvent contains browser objects; bind the event in the app."
    }
  },
  {
    "name": "onPaste",
    "payload": {
      "x-kit-unsupported": "ClipboardEvent contains browser objects; bind the event in the app."
    }
  }
]
```

## Candidates

- `editor-composer/portable-composer` — Shows portable composer with Editor. Use it for record descriptions, documents, and comment composers.

## Unsupported props

- `sendAction.onPress` — Event handlers are not settable props; use component events/actions with an app binding.
- `stopAction.onPress` — Event handlers are not settable props; use component events/actions with an app binding.
- `attachments.onRemove` — Event handlers are not settable props; use component events/actions with an app binding.
- `attachments.onRetry` — Event handlers are not settable props; use component events/actions with an app binding.
- `onOpenAttachment` — Event handlers are not settable props; use component events/actions with an app binding.
- `attachAction.onFiles` — Event handlers are not settable props; use component events/actions with an app binding.
- `containerRef` — React refs point to mounted objects; wire them in the app.
- `onChange.payload.json.content[].attrs.*` — unknown has no JSON value contract.
- `onChange.payload.json.content[].content` — Recursive type requires a bounded app schema.
- `onChange.payload.json.content[].marks[].attrs.*` — unknown has no JSON value contract.
- `onChange` — Event handlers are not settable props; use component events/actions with an app binding.
- `sources[].search` — Function/render prop requires application code; it is not a literal or binding.
- `sources[].canOpen` — Function/render prop requires application code; it is not a literal or binding.
- `sources[].renderItem` — Function/render prop requires application code; it is not a literal or binding.
- `sources[].renderChip` — Function/render prop requires application code; it is not a literal or binding.
- `sources[].renderPreview` — Function/render prop requires application code; it is not a literal or binding.
- `sources[].href` — Function/render prop requires application code; it is not a literal or binding.
- `sources[].toMarkdown` — Function/render prop requires application code; it is not a literal or binding.
- `triggerMenus.*.emptyAction.onAction` — Event handlers are not settable props; use component events/actions with an app binding.
- `menuAnchorRef` — React refs point to mounted objects; wire them in the app.
- `commentAnchors.onCommentSelection` — Event handlers are not settable props; use component events/actions with an app binding.
- `commentAnchors.onAnchorClick` — Event handlers are not settable props; use component events/actions with an app binding.
- `onUploadImage.file` — File is a runtime object, not a JSON object.
- `onUploadImage.ctx.onProgress` — Event handlers are not settable props; use component events/actions with an app binding.
- `onUploadImage.ctx` — { onProgress: (progress: number) => void; } has no expressible JSON fields.
- `onUploadImage` — Event handlers are not settable props; use component events/actions with an app binding.
- `onUploadVideo.file` — File is a runtime object, not a JSON object.
- `onUploadVideo.ctx.onProgress` — Event handlers are not settable props; use component events/actions with an app binding.
- `onUploadVideo.ctx` — { onProgress: (progress: number) => void; } has no expressible JSON fields.
- `onUploadVideo` — Event handlers are not settable props; use component events/actions with an app binding.
- `resolveMediaSrc` — Function/render prop requires application code; it is not a literal or binding.
- `extraSlashCommands[].run` — Function/render prop requires application code; it is not a literal or binding.
- `onSubmit.payload` — KeyboardEvent contains browser objects; bind the event in the app.
- `onSubmit` — Event handlers are not settable props; use component events/actions with an app binding.
- `ref` — DOM escape hatches and mounted references are not settable manifest props.
- `onPaste.payload` — ClipboardEvent contains browser objects; bind the event in the app.
- `onPaste` — Event handlers are not settable props; use component events/actions with an app binding.
- `agent.onComment` — Event handlers are not settable props; use component events/actions with an app binding.
- `agent.onProposalDecision` — Event handlers are not settable props; use component events/actions with an app binding.
