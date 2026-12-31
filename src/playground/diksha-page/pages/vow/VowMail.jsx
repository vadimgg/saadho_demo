import { RichText } from '#components/RichText.jsx';
import './vow-mail.css';

/** Where to write for anything else: a quiet line of its own under the questions, on their night, so that it is not one more question. */
export function VowMail({ text, mail, href }) {
  return (
    <div className="vow-mail" data-nav="dark">
      <p className="container t-body">
        <RichText value={[`${text} `, { text: mail, href }]} />
      </p>
    </div>
  );
}
