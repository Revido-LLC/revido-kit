"use client";

import { createContext, useContext } from "react";
import TaskItem from "@tiptap/extension-task-item";
import { NodeViewContent, NodeViewWrapper, ReactNodeViewRenderer, type NodeViewProps } from "@tiptap/react";
import { Checkbox } from "../../components/checkbox/checkbox";
import { useKitMessages } from "../../providers/kit-messages";

export const EditorTaskDisabledContext = createContext(false);

function TaskItemView({ node, editor, updateAttributes }: NodeViewProps) {
  const t = useKitMessages();
  const disabled = useContext(EditorTaskDisabledContext);
  const label = node.firstChild?.textContent || t("Untitled task");
  return (
    <NodeViewWrapper className="contents">
      <span contentEditable={false} className="flex h-[1lh] shrink-0 items-center">
        <Checkbox aria-label={t("Task item checkbox for {task}", { task: label })}
          isSelected={Boolean(node.attrs.checked)} isDisabled={disabled}
          onChange={checked => {
            if (editor.isEditable) updateAttributes({ checked });
          }}
        />
      </span>
      <NodeViewContent as="div" className="min-w-0 flex-1" />
    </NodeViewWrapper>
  );
}

export const KitTaskItem = TaskItem.extend({
  addNodeView() {
    return ReactNodeViewRenderer(TaskItemView, {
      as: "li",
      attrs: ({ node, HTMLAttributes }) => ({
        ...HTMLAttributes,
        "data-type": "taskItem",
        "data-checked": String(Boolean(node.attrs.checked)),
      }),
    });
  },
}).configure({ nested: true, HTMLAttributes: { "data-type": "taskItem" } });
