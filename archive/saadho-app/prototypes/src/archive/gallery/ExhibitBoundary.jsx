import { Component } from 'react';
import './exhibit-boundary.css';

/**
 * Prototype: one exhibit of the archive's gallery. Archived designs are frozen while the live
 * pieces they use move on, so one may stop drawing: it then says so in its place, and the rest
 * of the gallery stands. broken: what to say, before the error's own words.
 */
export class ExhibitBoundary extends Component {
  state = { error: null };

  static getDerivedStateFromError(error) {
    return { error };
  }

  render() {
    const { error } = this.state;
    if (!error) return this.props.children;
    return (
      <p className="exhibit-boundary container t-body-s" role="note">
        {this.props.broken}: {String(error?.message ?? error)}
      </p>
    );
  }
}
