import { Section } from '#sections/parts/Section.jsx';
import { PlaceGather } from './PlaceGather.jsx';
import { PlaceSky } from './PlaceSky.jsx';
import './place.css';
export const theme = 'nightfall';
export const marks = 'leaf-gold';
export default function Place({ words }) {
  return (
    <main className="place-page">
      <div className="page-part"><Section id="prayer" surface="sand"><h2 id="prayer-title">{words.prayer.heading}</h2><div style={{height:500}} /></Section></div>
      <div className="page-part"><PlaceSky hour="evening" /><PlaceGather id="ready" words={words.guru} request={words.request} /></div>
      <div className="page-part"><div style={{height:500,background:'linear-gradient(var(--place-night),var(--bark))'}}/></div>
      <div className="page-part"><PlaceSky hour="morning" /></div>
      <div className="page-part"><Section id="remember" surface="sand"><h2 id="remember-title">{words.remember.heading}</h2><div style={{height:900}} /></Section></div>
    </main>
  );
}
