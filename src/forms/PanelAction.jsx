import { Button } from '#components/Button.jsx';
import './panel-action.css';

function SendingWave() {
  return (
    <svg className="panel-action__wave" viewBox="0 0 84 14" aria-hidden="true">
      <path d="M-28 7q7 -7 14 0t14 0q7 -7 14 0t14 0q7 -7 14 0t14 0q7 -7 14 0t14 0q7 -7 14 0t14 0" />
    </svg>
  );
}

export function PanelAction({ faces, face, busy, sending, ...button }) {
  return (
    <Button
      className="panel-action"
      {...button}
      faces={{ ...faces, wave: { icon: <SendingWave /> } }}
      face={busy ? 'wave' : face}
      aria-disabled={busy || undefined}
      aria-label={busy ? sending : undefined}
    />
  );
}
