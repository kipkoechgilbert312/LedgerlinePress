import { Component, type ReactNode } from "react";

type Props = { label: string; children: ReactNode };
type State = { error: Error | null };

/**
 * Wraps each admin tab. A failing panel shows its name, the error message and a
 * retry button, instead of leaving the desk blank.
 */
export class DeskTabBoundary extends Component<Props, State> {
  state: State = { error: null };

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  componentDidCatch(error: Error) {
    console.error(`[desk] ${this.props.label} failed`, error);
  }

  render() {
    if (!this.state.error) return this.props.children;
    return (
      <div className="rounded-2xl border border-red-200 bg-red-50 p-5 text-sm text-red-900">
        <p className="font-semibold">“{this.props.label}” could not load.</p>
        <p className="mt-1 break-words text-xs">{this.state.error.message || "Unknown error"}</p>
        <details className="mt-2 text-xs">
          <summary className="cursor-pointer">Technical details</summary>
          <pre className="mt-1 max-h-48 overflow-auto whitespace-pre-wrap break-all rounded bg-white p-2">{String(this.state.error.stack || "").split("\n").slice(0, 8).join("\n")}</pre>
        </details>
        <button
          type="button"
          className="mt-3 rounded-lg border border-red-300 bg-white px-3 py-1.5 text-xs font-semibold text-red-800"
          onClick={() => this.setState({ error: null })}
        >
          Try again
        </button>
      </div>
    );
  }
}
