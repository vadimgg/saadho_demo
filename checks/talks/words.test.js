import { describe, expect, it } from 'vitest';
import { FIT, fitting, known } from '#lib/talks/match.js';
import { lettersApart } from '#lib/talks/near.js';
import { plain, wordsOf } from '#lib/talks/words.js';

/** How well one word fits the other, as if they were the only two there are. */
const fit = (asked, word) => fitting(plain(asked), [{ ...known(plain(word)), count: 1 }]).get(0) ?? 0;
const pairs = (text) => text.trim().split(/\s*,\s*/).map((pair) => pair.split(' '));

describe('one spelling for each Hindi word', () => {
  it.each(pairs('ग़ुस्सा गुस्सा, हिन्दी हिंदी, माँ मां, दुःख दुख, शान्ति शांति, सम्बन्ध संबंध, उद्देश्य उदेश्य, महत्त्व महत्व, ज़िंदगी ज़िन्दगी, क्‍या क्या, ॐ ओम'))('%s is %s', (a, b) => {
    expect(plain(a)).toBe(plain(b));
  });

  it('says where each word stands in the text as it was written', () => {
    const text = 'क्या ग़ुस्सा God’s है?';
    expect(wordsOf(text).map(({ word, from, to }) => [word, text.slice(from, to)])).toEqual([['क्या', 'क्या'], ['गुस्सा', 'ग़ुस्सा'], ['god', 'God’s'], ['है', 'है']]);
  });
});

describe('Hindi and English letters', () => {
  it.each(pairs(`dhyan ध्यान, dhyaan ध्यान, gussa ग़ुस्सा, gusa गुस्सा, gyan ज्ञान, jnana ज्ञान, shiva शिव, man मन, maa माँ, main मैं, ram राम, kali काली,
    dukh दुःख, karma कर्म, dharam धर्म, moksh मोक्ष, mrityu मृत्यु, krishna कृष्ण, shanti शान्ति, sadhna साधना, chinta चिंता, bhay भय, hriday हृदय,
    vairagya वैराग्य, bacche बच्चे, bachche बच्चे, bache बच्चे, shaadi शादी, pyaar प्यार, navratri नवरात्रि, seva सेवा, sewa सेवा, gita गीता, geeta गीता,
    neend नींद, nind नींद, ichha इच्छा, iccha इच्छा, uddeshya उद्देश्य, jeevan जीवन, zindagi ज़िंदगी, om ॐ, bimari बीमारी`))('%s is %s, both ways', (latin, hindi) => {
    expect(fit(latin, hindi)).toBeGreaterThan(0.9);
    expect(fit(hindi, latin)).toBeGreaterThan(0.9);
  });

  it.each(pairs('energy एनर्जी, purpose पर्पस, meditation मेडिटेशन, depression डिप्रेशन, love लव, life लाइफ, control कंट्रोल, thoughts थॉट्स, consciousness कॉन्शियसनेस, focus फोकस, guilt गिल्ट'))('%s is %s, an English word', (english, hindi) => {
    expect(fit(english, hindi)).toBeGreaterThan(0.55);
    expect(fit(hindi, english)).toBeGreaterThan(0.55);
  });

  it.each(pairs('rishta रिश्तों, rishte रिश्ता, vichar विचारों, bhavna भावनाओं, mile मिलते, dukh दुखों'))('%s finds %s', (latin, hindi) => {
    expect(fit(latin, hindi)).toBe(FIT.ending);
  });

  it.each(pairs('shiv सेवा, man मैं, man माँ, kali खाली, matter मित्र, god गोद, fire फिर, sun सुन, fear फिर, dhan ध्यान, feel fill, man mantras'))('%s is not %s', (a, b) => {
    expect(fit(a, b)).toBeLessThan(0.86);
    if (b !== 'mantras') expect(fit(a, b)).toBe(0);
  });
});

it('counts the letters between two words', () => {
  expect(lettersApart('anxeity', 'anxiety', 2)).toBe(1);
  expect(lettersApart('meditaton', 'meditation', 2)).toBe(1);
  expect(lettersApart('kitten', 'sitting', 3)).toBe(3);
  expect(lettersApart('kitten', 'sitting', 2)).toBe(3);
});
