import { RequestButton } from '../../given/RequestButton.jsx';
import { MarkRebirth } from './MarkRebirth.jsx';
import { MarkSign } from './MarkSign.jsx';

export const theme = 'ember';

export default function Mark({ words }) {
  return (
    <main className="mark-page">
      <div style={{ height: '100vh', background: 'var(--bark)' }}><RequestButton words={words.request} sign={MarkSign} /></div>
      <div className="page-part"><MarkRebirth {...words.initiation.rebirth} /></div>
      <div style={{ height: '100vh', background: 'var(--bark)' }} />
    </main>
  );
}
