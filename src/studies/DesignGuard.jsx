import { Component } from 'react';

/**
 * Holds a design that fails, so its section's menu is still there to choose another by: a design
 * made for one page may not be ready for another's words. What went wrong is in the console.
 * Keyed by the design, so the next one starts afresh.
 */
export class DesignGuard extends Component {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    const { name, children } = this.props;
    if (!this.state.failed) return children;
    return (
      <section className="section container">
        <p className="muted">The design “{name}” can’t show this section’s words yet. The browser’s console says why.</p>
      </section>
    );
  }
}
