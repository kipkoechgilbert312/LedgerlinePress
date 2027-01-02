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
        <div className="adv-card adv-stack" style={{ gap: 8 }}>
          <p style={{ fontWeight: 700, color: "var(--adv-ink)" }}>This section could not load.</p>
          <p className="adv-muted">{this.state.error}</p>
          <div><button type="button" className="adv-btn-link" onClick={() => this.setState({ error: "" })}>Try again</button></div>
        </div>
      );
    }
    return this.props.children;
  }
}
