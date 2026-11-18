'use client';
import {Component, type ErrorInfo, type ReactNode} from 'react';

/**
 * Keeps one misbehaving preview from taking the page down: a component that throws while rendering would otherwise
 * unmount the whole React tree. Shows `fallback` instead and tells the caller via `onError`.
 */
export class PreviewBoundary extends Component<{children?: ReactNode; fallback: ReactNode; onError?: () => void}, {failed: boolean}> {
  state = {failed: false};
  static getDerivedStateFromError() { return {failed: true}; }
  componentDidCatch(_error: Error, _info: ErrorInfo) { this.props.onError?.(); }
  render() { return this.state.failed ? this.props.fallback : this.props.children; }
}
