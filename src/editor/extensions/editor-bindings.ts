import type { EditorProps } from "../types";
/** Mutable adapter for the external engine. Updating callbacks never rebuilds its schema or loses selection. */
export class EditorBindings {
  constructor(private props: EditorProps) {}
  update(props: EditorProps) {
    this.props = props;
  }
  get current() {
    return this.props;
  }
}
