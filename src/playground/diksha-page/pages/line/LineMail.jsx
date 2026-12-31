import { RichText } from '#components/RichText.jsx';
import './line-mail.css';

/** Where to write for anything else: a line of its own under the questions, on their night, so that it is seen without a press. */
export function LineMail({ text, mail, href }) {
  return (
    <div className="line-mail" data-nav="dark">
      <p className="container t-body">
        <RichText value={[`${text} `, { text: mail, href }]} />
      </p>
    </div>
  );
}
