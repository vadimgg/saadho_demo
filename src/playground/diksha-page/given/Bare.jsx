import { Button } from '#components/Button.jsx';
import { RequestButton } from './RequestButton.jsx';
import './bare.css';

/**
 * Every word of the page, bare and in order: what each design's folder holds until its builder has drawn it, to show that the ground holds.
 * A design replaces it and takes nothing from here but the words, and RequestButton.
 */
export default function Bare({ words }) {
  const { hero, what, welcome, path, prayer, guru, know, remember, initiation, faq, closing, request } = words;
  return (
    <main className="diksha-bare container">
      <section className="diksha-bare__part">
        <h1 className="t-display">{hero.heading}</h1>
        {hero.lines.map((line) => (
          <p key={line} className="t-lede">{line}</p>
        ))}
        <Button href={hero.button.to}>{hero.button.label}</Button>
      </section>

      <section className="diksha-bare__part">
        <h2 className="t-title">{what.heading}</h2>
        <p className="t-title-s" lang="hi">{what.hindi}</p>
        <p className="t-lede t-hindi" lang="hi">{what.lead.hindi}</p>
        <p className="t-lede">{what.lead.english}</p>
        {what.vow.map(({ hindi, english }) => (
          <div key={english} className="diksha-bare__pair">
            <p className="t-body t-hindi" lang="hi">{hindi}</p>
            <p className="t-body">{english}</p>
          </div>
        ))}
        <p className="t-label">{what.by}</p>
      </section>

      <section className="diksha-bare__part">
        <h2 className="t-title">{welcome.heading}</h2>
        <p className="t-lede">{welcome.call}</p>
        <p className="t-body">{welcome.text}</p>
        <p className="t-body">{welcome.blessing}</p>
      </section>

      <section className="diksha-bare__part" id="path">
        <h2 className="t-title">{path.heading}</h2>
        <p className="t-body">{path.intro}</p>
        <ol className="diksha-bare__list">
          {path.steps.map(({ step, title, text, link }) => (
            <li key={step}>
              <p className="t-label">{step}</p>
              <h3 className="t-heading">{title}</h3>
              <p className="t-body">{text}</p>
              {link && <a className="t-body-s" href={link.href}>{link.label}</a>}
            </li>
          ))}
        </ol>
        <a className="t-body-s" href={path.mail.href}>{path.mail.label}</a>
      </section>

      <section className="diksha-bare__part">
        <h2 className="t-title">{prayer.heading}</h2>
        <ul className="diksha-bare__list">
          {prayer.items.map(({ title, text }) => (
            <li key={title}>
              <h3 className="t-heading">{title}</h3>
              <p className="t-body">{text}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="diksha-bare__part">
        <h2 className="t-title">{guru.heading}</h2>
        <p className="t-lede">{guru.lead}</p>
        <p className="t-body">{guru.text}</p>
        <p className="t-body">{guru.closing}</p>
        <RequestButton words={request} />
      </section>

      <section className="diksha-bare__part">
        <h2 className="t-title">{know.heading}</h2>
        <ul className="diksha-bare__list">
          {know.items.map(({ title, text }) => (
            <li key={title}>
              <h3 className="t-heading">{title}</h3>
              <p className="t-body">{text}</p>
            </li>
          ))}
        </ul>
        <a className="t-body-s" href={know.link.href}>{know.link.label}</a>
      </section>

      <section className="diksha-bare__part">
        <h2 className="t-title">{remember.heading}</h2>
        <p className="t-label">{remember.intro}</p>
        <ol className="diksha-bare__list">
          {remember.items.map(({ first, rest }) => (
            <li key={first}>
              <p className="t-heading">{first}</p>
              <p className="t-body">{rest}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="diksha-bare__part">
        <h2 className="t-title">{initiation.heading}</h2>
        {initiation.paragraphs.map((text) => (
          <p key={text} className="t-body">{text}</p>
        ))}
        <p className="t-lede">{initiation.rebirth.lead}</p>
        {initiation.rebirth.lines.map((line) => (
          <p key={line} className="t-heading">{line}</p>
        ))}
        <p className="t-label">{initiation.rebirth.by}</p>
      </section>

      <section className="diksha-bare__part">
        <h2 className="t-title">{faq.heading}</h2>
        <p className="t-title-s" lang="hi">{faq.hindi}</p>
        <dl className="diksha-bare__list">
          {faq.items.map(({ question, answer }) => (
            <div key={question}>
              <dt className="t-heading-s">{question}</dt>
              <dd className="t-body">{answer}</dd>
            </div>
          ))}
        </dl>
        <p className="t-body">
          {faq.more.text} <a href={faq.more.href}>{faq.more.mail}</a>
        </p>
      </section>

      <section className="diksha-bare__part">
        {closing.lines.map((line) => (
          <p key={line} className="t-lede">{line}</p>
        ))}
      </section>
    </main>
  );
}
