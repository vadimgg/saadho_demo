import { Component } from 'react';

/**
 * Holds a design that fails, so its section's menu is still there to choose another by: a design
 * made for one page may not be ready for another's words. What went wrong is in the console.
 * The next design (`name`) starts afresh.
 */
export class DesignGuard extends Component {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidUpdate(was) {
    if (this.state.failed && was.name !== this.props.name) this.setState({ failed: false });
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
