import { ThreadPath } from './ThreadPath.jsx';
import { ThreadTied } from './ThreadTied.jsx';
import './thread.css';

export const theme = 'dusk';
export const marks = 'leaf-gold';

export default function Thread({ words }) {
  const { path, closing } = words;
  return (
    <main>
      <div className="page-part" style={{ height: '100svh' }} />
      <div className="page-part">
        <ThreadPath id="path" {...path} />
      </div>
      <div className="page-part" style={{ height: '100svh' }} />
      <div className="page-part"><ThreadTied {...closing} /></div>
    </main>
  );
}
