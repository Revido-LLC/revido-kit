# ChatReactionPicker

> Anchored quick emoji reactions and a searchable compact English/Dutch emoji collection.

- Status: **beta**
- Category: Overlays
- Import: `import { ChatReactionPicker } from "@revido/kit";`
- Live docs: https://kit.revido.co/components/chat-reaction-picker

Anchored reaction popover. Use triggerRef + isOpen or PopoverTrigger; the consumer owns reaction persistence.

## When to use

- Pass bubble triggerRef, isOpen and onOpenChange, or compose inside PopoverTrigger.
- value is the current reader's reaction. onChange(null) removes the same selected emoji.
- Defaults to six quick emoji and 36 common emoji; emojiList replaces the small offline dataset.
- Names follow the provider locale (English/Dutch); search matches both languages. Other locales can provide emojiList.

## When not to use

- Full emoji authoring keyboards need a dedicated composer integration.

## Keyboard

- Tab between named toggle buttons; Enter/Space selects.
- More emoji reveals search and results; Escape closes the popover.

## Props

| Prop | Type | Default | Description |
|---|---|---|---|
| `onChange` (required) | `(emoji: string \| null) => void` |  | Persist a reaction or remove it with null; close the popover in this callback if desired. |
| `aria-label` | `string` |  | Accessible name for the popover dialog when its content has no heading. |
| `className` | `string` |  | Classes for the popover surface, which already has its own padding. Placement only: width, position, flex/grid. Space with parent gaps, not margins. Use props for colour, type, spacing, size and shape. |
| `emojiList` | `readonly ChatEmoji[]` | `chatEmoji` | Optional compact replacement dataset with accessible names in English/Dutch. |
| `emojis` | `readonly string[]` | `["👍", "❤️", "😂", "😮", "😢", "🙏"]` | Quick row; defaults to six common reactions. |
| `inline` | `boolean` |  | Draws the popover open in the page where you write it, for docs, previews and tests. It covers nothing and does not take the focus. Use it without a trigger. `isOpen={false}` hides it, and a close button in it only calls `onOpenChange`. |
| `preview` | `boolean` |  | Non-interactive preview: keep trigger focus and let React Aria label the popover itself. |
| `size` | `"auto" \| "compact" \| "lg" \| "md" \| "sm" \| "xl" \| "xs"` |  | Width from Kit layout tokens; auto follows content up to the wide limit. |
| `value` | `string` |  | Current reader's reaction; choosing it again calls onChange(null). |
| `arrowBoundaryOffset` | `number` | `0` | The minimum distance the arrow's edge should be from the edge of the overlay element. |
| `arrowRef` | `RefObject<Element>` |  | A ref for the popover arrow element. |
| `boundaryElement` | `Element` | `document.body` | Element that that serves as the positioning boundary. |
| `containerPadding` | `number` | `12` | The placement padding that should be applied between the element and its surrounding container. |
| `crossOffset` | `number` | `0` | The additional offset applied along the cross axis between the element and its anchor element. |
| `getTargetRect` | `((target: Element) => DOMRect)` | `target.getBoundingClientRect()` | Overrides the target element's bounding rectangle. Useful for positioning relative to a specific point such as the mouse cursor (e.g. context menus) or text selection. |
| `isEntering` | `boolean` |  | Whether the popover is currently performing an entry animation. |
| `isExiting` | `boolean` |  | Whether the popover is currently performing an exit animation. |
| `isKeyboardDismissDisabled` | `boolean` | `false` | Whether pressing the escape key to close the popover should be disabled. Most popovers should not use this option. When set to true, an alternative way to close the popover with a keyboard must be provided. |
| `isNonModal` | `boolean` |  | Whether the popover is non-modal, i.e. elements outside the popover may be interacted with by assistive technologies. Most popovers should not use this option as it may negatively impact the screen reader experience. Only use with components such as combobox, which are designed to handle this situation carefully. |
| `maxHeight` | `number` |  | The maxHeight specified for the overlay element. By default, it will take all space up to the current viewport height. |
| `offset` | `number` | `8` | The additional offset applied along the main axis between the element and its anchor element. |
| `placement` | `Placement` | `'bottom'` | The placement of the element with respect to its anchor element. |
| `render` | `DOMRenderFunction<"div", PopoverRenderProps>` |  | Overrides the default DOM element with a custom render function. This allows rendering existing components with built-in styles and behaviors such as router links, animation libraries, and pre-styled components. Requirements: - You must render the expected element type (e.g. if `<button>` is expected, you cannot render an `<a>`). - Only a single root DOM element can be rendered (no fragments). - You must pass through props and ref to the underlying DOM element, merging with your own prop as appropriate. |
| `scrollRef` | `RefObject<Element>` | `overlayRef` | A ref for the scrollable region within the overlay. |
| `shouldCloseOnInteractOutside` | `((element: Element) => boolean)` |  | When user interacts with the argument element outside of the popover ref, return true if onClose should be called. This gives you a chance to filter out interaction with elements that should not dismiss the popover. By default, onClose will always be called on interaction outside the popover ref. |
| `shouldFlip` | `boolean` | `true` | Whether the element should flip its orientation (e.g. top to bottom or left to right) when there is insufficient room for it to render completely. |
| `shouldSkipAnimation` | `boolean` |  | Whether the popover should appear and disappear without an entry or exit animation. This is used by components such as PreviewTrigger to skip animations when quickly swapping between overlays. |
| `shouldUpdatePosition` | `boolean` | `true` | Whether the overlay should update its position automatically. |
| `trigger` | `string` |  | The name of the component that triggered the popover. This is reflected on the element as the `data-trigger` attribute, and can be used to provide specific styles for the popover depending on which element triggered it. |
| `triggerRef` | `RefObject<Element>` |  | The ref for the element which the popover positions itself with respect to. When used within a trigger component such as DialogTrigger, MenuTrigger, Select, etc., this is set automatically. It is only required when used standalone. |
| `UNSTABLE_portalContainer` | `Element` | `document.body` | **Deprecated:** - Use a parent UNSAFE_PortalProvider to set your portal container instead.. The container element in which the overlay portal will be placed. This may have unknown behavior depending on where it is portalled to. |

## Sample

Short and complete, with made-up data.

```tsx
"use client";

import { ChatReactionPicker } from "@revido/kit";
import { useState } from "react";

export function Example() {
  const [emoji, setEmoji] = useState("👍");

  return (
    <ChatReactionPicker value={emoji} onChange={(next) => setEmoji(next ?? "")} inline />
  );
}
```

## Examples

### Quick reactions

Shows quick reactions with ChatReactionPicker. Use it to pass bubble triggerRef, isOpen and onOpenChange, or compose inside PopoverTrigger.

Usage fragment · Supply the application values shown below.

```tsx
<PopoverTrigger><Button>React</Button><ChatReactionPicker value={reaction} onChange={setReaction} /></PopoverTrigger>
```

### Custom quick row

Shows custom quick row with ChatReactionPicker. Use it to pass bubble triggerRef, isOpen and onOpenChange, or compose inside PopoverTrigger.

Usage fragment · Supply the application values shown below.

```tsx
<ChatReactionPicker triggerRef={bubbleRef} isOpen={open} onOpenChange={setOpen} emojis={["🎉", "🙌", "🚀", "✅", "👀", "❤️"]} value={reaction} onChange={setReaction} />
```

## Related

- [ChatMessageActions](https://kit.revido.co/components/chat-message-actions.md)
- [Popover](https://kit.revido.co/components/popover.md)
- [ChatBubble](https://kit.revido.co/components/chat-bubble.md)

## Agent readiness

- Readiness: **composable**
- Manifest import: `import { manifest, getComponent } from "@revido/kit/manifest";`
- Component entry: `@revido/kit`

### Props schema

```json
{
  "type": "object",
  "properties": {
    "value": {
      "anyOf": [
        {
          "type": "string"
        },
        {
          "type": "null"
        }
      ],
      "description": "Current reader's reaction; choosing it again calls onChange(null)."
    },
    "emojis": {
      "type": "array",
      "items": {
        "type": "string"
      },
      "description": "Quick row; defaults to six common reactions.",
      "default": [
        "👍",
        "❤️",
        "😂",
        "😮",
        "😢",
        "🙏"
      ]
    },
    "emojiList": {
      "type": "array",
      "items": {
        "type": "object",
        "properties": {
          "emoji": {
            "type": "string"
          },
          "en": {
            "type": "string"
          },
          "nl": {
            "type": "string"
          }
        },
        "required": [
          "emoji",
          "en",
          "nl"
        ],
        "additionalProperties": false
      },
      "description": "Optional compact replacement dataset with accessible names in English/Dutch."
    },
    "size": {
      "type": "string",
      "enum": [
        "auto",
        "compact",
        "lg",
        "md",
        "sm",
        "xl",
        "xs"
      ],
      "description": "Width from Kit layout tokens; auto follows content up to the wide limit."
    },
    "preview": {
      "type": "boolean",
      "description": "Non-interactive preview: keep trigger focus and let React Aria label the popover itself."
    },
    "inline": {
      "type": "boolean",
      "description": "Draws the popover open in the page where you write it, for docs, previews and tests. It covers nothing and does not take\nthe focus. Use it without a trigger. `isOpen={false}` hides it, and a close button in it only calls `onOpenChange`."
    },
    "className": {
      "type": "string",
      "description": "Classes for the popover surface, which already has its own padding. Placement only: width, position, flex/grid. Space with parent gaps, not margins. Use props for colour, type, spacing, size and shape."
    },
    "isOpen": {
      "type": "boolean"
    },
    "defaultOpen": {
      "type": "boolean"
    }
  },
  "additionalProperties": false,
  "x-kit-aria": true,
  "patternProperties": {
    "^aria-(label)$": {
      "type": "string"
    }
  }
}
```

### Events

```json
[
  {
    "name": "onChange",
    "payload": {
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
  {
    "name": "onOpenChange",
    "payload": {
      "type": "boolean"
    }
  }
]
```

## Candidates

- `chat-reaction-picker/sample` — A short, complete ChatReactionPicker.

## Unsupported props

- `$inherits` — Inherited handlers and DOM escape hatches are not settable; wire events in the app.
- `onChange` — Event handler; use component events/actions with an app binding.
- `onOpenChange` — Event handler; use component events/actions with an app binding.
