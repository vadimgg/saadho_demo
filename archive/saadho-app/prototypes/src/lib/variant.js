import { createElement } from 'react';

/**
 * A design that is another design with some of its props fixed (the questions on the night:
 * FaqAsk with surface 'night'). The fixed props win over the content's, so the design always
 * looks as its name says. Registered under its own name (components/program/sections.js).
 */
export function variant(Component, fixed) {
  function Variant(props) {
    return createElement(Component, { ...props, ...fixed });
  }
  Variant.displayName = `${Component.displayName || Component.name}(${Object.values(fixed).join(', ')})`;
  return Variant;
}
