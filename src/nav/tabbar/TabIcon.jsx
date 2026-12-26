import './tab-icon.css';

/** One of the bar's drawings, in the client's brush: name is 'home' | 'satsang' (the sun) |
    'sadhana' (the lotus) | 'namo' (the joined palms) | 'menu' (the logo's waves; the x they cross
    into, in a button that is expanded). Painted by tab-icon.css, in the colours round it. */
export const TabIcon = ({ name }) => <span className="tab-icon" data-icon={name} aria-hidden="true" />;
