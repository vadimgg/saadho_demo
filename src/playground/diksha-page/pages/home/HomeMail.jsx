import { RichText } from '#components/RichText.jsx';
import './home-mail.css';

/** Where to write for anything else: a quiet line of its own under the questions, on their night, so that it is not one more question. */
export function HomeMail({ text, mail, href }) {
  return (
    <div className="home-mail" data-nav="dark">
      <p className="container t-body">
        <RichText value={[`${text} `, { text: mail, href }]} />
      </p>
    </div>
  );
}
