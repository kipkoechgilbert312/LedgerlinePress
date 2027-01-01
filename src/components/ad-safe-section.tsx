import { Component, type ReactNode } from "react";

/**
 * Wraps one dashboard section so an error in it shows a message and a retry
 * button, instead of stopping the whole advertiser dashboard.
 */
export class AdSafeSection extends Component<{ children: ReactNode }, { error: string }> {
  state = { error: "" };

  static getDerivedStateFromError(e: Error) {
    return { error: e?.message || "Something went wrong." };
  }

  render() {
    if (this.state.error) {
      return (
        <div className="space-y-2 rounded-xl border border-line bg-card p-4 text-sm">
          <p className="font-semibold text-ink">This section could not load.</p>
          <p className="text-mute">{this.state.error}</p>
          <button type="button" className="underline" onClick={() => this.setState({ error: "" })}>
            Try again
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}
