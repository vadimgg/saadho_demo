/* English words as they are written in Hindi letters, where spelling alone wouldn't tell (sound.js
   works the others out). It also keeps an English word from being taken for a Hindi one: "god" is
   not गोद, a lap, nor "fire" फिर, again. From the words that are said in the talks: add more here. */
export const IN_HINDI = Object.fromEntries(`
  addiction एडिक्शन, ai एआई, anger एंगर, anxiety एंजायटी, awareness अवेयरनेस, bad बैड, bed बेड, business बिजनेस,
  career करियर, choice चॉइस, conscious कॉन्शियस, consciousness कॉन्शियसनेस, death डेथ, desire डिजायर, dream ड्रीम,
  easy इजी, education एजुकेशन, ego ईगो, experience एक्सपीरियंस, faith फेथ, fear फियर, fire फायर, forgiveness फॉरगिवनेस,
  future फ्यूचर, goal गोल, god गॉड, happiness हैप्पीनेस, happy हैप्पी, hate हेट, human ह्यूमन, inner इनर, intuition इंट्यूशन,
  jealousy जेलसी, journey जर्नी, joy जॉय, life लाइफ, light लाइट, loneliness लोनलीनेस, lonely लोनली, love लव,
  marriage मैरिज, media मीडिया, men मेन, mind माइंड, money मनी, moon मून, music म्यूजिक, observe ऑब्जर्व, pain पेन,
  peace पीस, positive पॉजिटिव, present प्रेजेंट, real रियल, reality रियलिटी, reason रीजन, ritual रिचुअल,
  science साइंस, son सन, soul सोल, spiritual स्पिरिचुअल, spirituality स्पिरिचुअलिटी, stage स्टेज, sun सन,
  technology टेक्नोलॉजी, time टाइम, trauma ट्रॉमा, unique यूनिक, universe यूनिवर्स, vibration वाइब्रेशन, wisdom विजडम`
  .split(',').map((pair) => pair.trim().split(' ')));
