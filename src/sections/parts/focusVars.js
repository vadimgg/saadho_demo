/** Where a painting's subject is (its `focus`, { x, y }), as the custom properties its CSS frames it
    by: --focus-x and --focus-y. A painting without one is framed on its middle. */
export const focusVars = ({ focus }) => focus && { '--focus-x': focus.x, '--focus-y': focus.y };
