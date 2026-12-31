import { arrives } from '#components/arrive/arrives.js';
import { Photo } from '#components/Photo.jsx';
import { Section } from '#sections/parts/Section.jsx';
import { SectionHead } from '#sections/parts/SectionHead.jsx';
import '#sections/parts/section-text.css';
import './home-welcome.css';

/** The welcome on paper, and beside it two of the Sangha who greet each other with folded hands, as its last line says. */
export function HomeWelcome({ id, heading, call, text, blessing, photo }) {
  return (
    <Section id={id} column={false} className="home-welcome">
      <div className="home-welcome__sides">
        <figure className="home-welcome__photo" ref={arrives}>
          <Photo photo={photo} sizes="(min-width: 60rem) 37rem, 100vw" />
        </figure>
        <div>
          <SectionHead id={id} title={heading} className="home-welcome__head" />
          <div className="section-text">
            <p className="home-welcome__call t-highlight">{call}</p>
            <p className="t-body">{text}</p>
            <p className="home-welcome__blessing t-highlight">{blessing}</p>
          </div>
        </div>
      </div>
    </Section>
  );
}
