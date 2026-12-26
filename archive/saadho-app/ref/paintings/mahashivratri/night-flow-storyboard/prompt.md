# The Sacred Flow of the Night: the storyboard, in more colour

[← All paintings](../../README.md) · a repainting of [the night's scenes](../../README.md#the-sacred-flow-of-the-night-the-nights-scenes)

- **Page:** Mahashivratri 2027
- **Section:** The Sacred Flow of the Night (its design: scenes). One painting beside each moment of the night, then the daybreak at the section's foot.
- **Status:** prompts to try (2026-12-20)

**The idea:** keep the set's painterly watercolour, its composition and its night, but give each
moment its own colours, so that read down the section the six paintings tell the story of the
night from dusk to dawn, like a storyboard. Today all six are the same amber on violet
([storyboard-now.png](references/storyboard-now.png)); the daybreak and the poem's dawn after
them already end the story in rose and gold, so the new colours are built to arrive there.

## What's in this folder

- `references/00-section-laptop.png`, `00-section-phone.png`: the section as it is on the page.
- `references/01-abhishekam.png` … `06-prasadam.png`: the six scenes as they are on the page,
  and `07-daybreak-wide.png`, the daybreak at the section's foot.
- `references/storyboard-now.png`: the six side by side, in the night's order.
- `references/style-why-this-night-shivalinga.png`: the "Why this night" Shivalinga, the
  painting the style variants (below) lean towards.
- `results/`: save what ChatGPT makes here (see "Saving results").

Where these live otherwise: the page shows graded web copies, `prototypes/src/paintings/night-flow/*.webp`
(graded toward gold by `prototypes/scripts/build-night-flow-scenes.py`); the originals are in
`assests/paintings/mahashivratri/night-flow-*.png`; each scene's own prompt and every result are
in `ref/paintings/mahashivratri/night-flow-<moment>/`.

## What stays the same in every prompt

- **Manner:** watercolour on paper, soft, loosely painted mist, pigment pooled in its folds.
- **Composition:** one small subject, low and to the right: its centre about three-fifths
  across and three-fifths down, about two-fifths of the picture's height. The left third and
  the top are empty night (the moment's words lie over it on a phone). Nothing reaches the edges.
- **The night:** near-black deep violet, and the outer fifth on every side one perfectly flat
  colour, exactly **#0D0713**, or a box shows round the painting on the page.
- **Gold** is the light in every painting: the thread that runs through the set.
- **Never:** neon, pastel or chalky colour, a rainbow, text, faces, the moon, stars, buildings.

## The story in colour (Prompt 1's arc)

| # | Moment | Hour | Its colours |
| --- | --- | --- | --- |
| 1 | Maha-abhishekam | dusk, just gone | the last of twilight: dusty rose and mauve mist, the water-light pearl and silver-blue turning gold on the stone, a few marigold petals and green bilva leaves on the base |
| 2 | Yagya | evening | fire: vermilion and saffron flame with a crimson heart, embers, smoke rising from charcoal into smoky lilac, the altar warm terracotta |
| 3 | Satsang with Gurudev | late evening | a room of lamplight: honey and amber light, the ivory and cream of shawls, the Sangha in deep indigo and plum shadow, one touch of saffron |
| 4 | Kirtan | midnight | the most colourful: the chant rising as ribbons of rose, coral, marigold and magenta mist round the circle, the drum warm ochre |
| 5 | Dhyan | the deepest hour | the stillest and coolest: indigo, midnight blue and a breath of teal round the figure, silver-lilac mist, one small soft gold glow at the heart |
| 6 | Maha-prasadam | before dawn | turmeric yellow and saffron food in ghee-gold bowls on banana-leaf green, steam rising pale peach and rose: the first warmth of the dawn |

## The subjects (paste into `THIS PAINTING:`)

1. **Maha-abhishekam:** the Shivalinga, a natural, slightly irregular dark stone on a wide round
   base, and a stream of light-water falling onto its crown out of the dark.
2. **Yagya:** a low, square stone fire altar (a havan kund), a calm flame rising from it and its
   smoke curling up.
3. **Satsang with Gurudev:** Gurudev seated, small, in a pool of light, the Sangha seated round
   him as soft silhouettes, no faces.
4. **Kirtan:** a circle of seekers seated round a drum, the chant rising from them as swirling
   mist, no faces.
5. **Dhyan:** one figure seated alone in meditation, in a soft glow, mist lying low round it.
6. **Maha-prasadam:** one large bowl and a few small bowls of glowing prasadam on the ground,
   steam rising from them.

## How to use these in ChatGPT

1. Start one chat for a set, so its paintings stay alike. Size: the widest landscape offered
   (1536 × 1024); we trim to 16:9.
2. For the first painting attach **its current painting** (e.g. `references/01-abhishekam.png`)
   and `references/storyboard-now.png`, then paste the prompt with that moment's lines.
3. For each next painting attach **its current painting** and **the first new result**, so the
   set keeps one hand, and paste the same prompt with the next moment's lines.
4. Prompt 4 makes the whole storyboard as one sheet: send it first if you want to judge a
   colour arc before painting six.

---

## Prompt 1: the night's colour journey, dusk to dawn (recommended)

Fill in the two lines in capitals from the tables above (the moment's subject and its colours
from "The story in colour").

```
Repaint the first attached watercolour with exactly the same subject, composition, size,
placement and painterly manner, changing only its colours. It is one painting in a set of six
that tells the night of Mahashivratri from dusk to dawn, like a storyboard: the second attached
image shows the set as it is now, all six the same amber on violet; in the new set each moment
has its own colours.

THIS PAINTING: [the moment's subject]
ITS COLOURS: [the moment's colours]

Keep: watercolour on paper; soft, loosely painted mist with pigment pooled in its folds; one
small subject low and to the right (its centre about three-fifths across and three-fifths
down, about two-fifths of the picture's height); the left third and the top empty night;
warm gold (#DBA955, pale gold #F6E1B5 at its brightest) as the light, the thread that runs
through the whole set.

Change: the colours. The moment's own colours glow in the light and in the mist close to the
subject, richer and more varied than the original's amber and violet, then deepen into plum and
violet as the mist spreads, so the set still belongs to one night. Luminous watercolour
pigment glowing out of the dark: never neon, never pastel or chalky, never a rainbow.

The night: near-black deep violet wherever the light doesn't reach. Edges: the painting
dissolves softly into the night; the outer fifth of the picture on every side is one perfectly
flat, even colour, exactly #0D0713 (red 13, green 7, blue 19), with no clouds, no texture, no
paper grain, no brush marks, no vignette, no frame and no border.

No text, no letters, no faces, no moon, no stars, no buildings, nothing reaching the edges.
```

## Prompt 2: the ritual's own colours

The same prompt as Prompt 1, with each moment's colours taken from what is offered and used
in it, the pigments of the puja. Paste Prompt 1 and use these for `ITS COLOURS:`, and add this
line after it: `The colours come from the ritual itself, as natural pigments: milk, ash,
kumkum, turmeric, sandalwood, marigold, leaves.`

| # | Moment | Its colours |
| --- | --- | --- |
| 1 | Maha-abhishekam | the milk-white and pearl of milk and water pouring, silver-grey bhasma (sacred ash) on the stone, the green of bilva leaves, gold |
| 2 | Yagya | kumkum red, ember orange, the black of charcoal, ghee-gold in the flame, the grey-violet of the smoke |
| 3 | Satsang | chandan (sandalwood) cream and soft tan, amber lamplight, the saffron border of a shawl |
| 4 | Kirtan | marigold orange, the pink of rose petals, small red kumkum dots, gold |
| 5 | Dhyan | indigo, ash-grey, the faint silver of a moonless sky, one small point of gold |
| 6 | Maha-prasadam | haldi (turmeric) yellow, saffron, ghee-gold, banana-leaf green, the brown of jaggery |

## Prompt 3: jewel lamps

The same again, each moment the colour of a gemstone lit from within, gold its setting. Paste
Prompt 1 and use these for `ITS COLOURS:`, and add: `Each moment glows like one jewel lit from
within, set in gold; the jewels are soft and painted, never glassy or faceted.`

| # | Moment | Its colours |
| --- | --- | --- |
| 1 | Maha-abhishekam | aquamarine and moonstone: cool water-light, turning gold on the stone |
| 2 | Yagya | carnelian and ruby |
| 3 | Satsang | topaz and amber, with pearl |
| 4 | Kirtan | rose quartz and garnet, sparks of citrine |
| 5 | Dhyan | lapis lazuli and sapphire, one small gold glint |
| 6 | Maha-prasadam | citrine and jade, a breath of peach |

## Prompt 4: the whole storyboard on one sheet

To see a colour arc at once before painting six. Attach `references/storyboard-now.png`. It
uses Prompt 1's colours; to try Prompt 2's or 3's, swap the six colour lines.

```
Paint a storyboard sheet of six small watercolour paintings, in three columns and two rows,
read left to right and top to bottom: the night of Mahashivratri from dusk to dawn. The
attached image shows the six as they are now, all the same amber on violet: keep each one's
subject, composition and painterly manner, and give each moment its own colours so the sheet
tells the night's story.

Every panel: watercolour on paper; one small glowing subject low and to the right, the left
third and the top empty night; soft mist with pigment pooled in its folds; warm gold as the
light; the night near-black deep violet (#0D0713), the panels' edges dissolving into it.
Thin gaps of the same night between the panels; no borders, no captions, no numbers.

1. The Shivalinga on its wide round base, a stream of light-water falling onto it: dusk just
   gone, dusty rose and mauve mist, pearl and silver-blue water-light turning gold, a few
   marigold petals and green leaves.
2. A low square stone fire altar, a calm flame and its smoke: vermilion and saffron flame,
   a crimson heart, smoke rising into smoky lilac.
3. Gurudev seated small in a pool of light, the Sangha round him as silhouettes: honey and
   amber light, ivory shawls, indigo and plum shadow, a touch of saffron.
4. A circle of seekers round a drum, the chant rising as mist: ribbons of rose, coral, marigold
   and magenta.
5. One figure seated alone in meditation: indigo, midnight blue, a breath of teal, silver-lilac
   mist, a small soft gold glow at the heart.
6. Bowls of glowing prasadam, steam rising: turmeric and saffron, ghee-gold, banana-leaf
   green, steam in pale peach and rose.

Luminous watercolour pigment glowing out of the dark: never neon, pastel or chalky. No text,
no faces, no moon, no stars, no buildings.
```

---

## Style A: in the manner of the "Why this night" Shivalinga, same composition

Closer to the Shivalinga on the violet night (`references/style-why-this-night-shivalinga.png`):
more defined, more textured watercolour, while each scene keeps its subject, place and size.
Attach the scene's current painting **first** and the Shivalinga **second**; this one keeps the
current colours.

```
Repaint the first attached watercolour in the manner of the second (a Shivalinga on a violet
night), keeping the first one's subject, composition, size and placement exactly, and its
colours: amber and gold light on a violet night.

THIS PAINTING: [the moment's subject]

From the second painting take its watercolour handling: the subject painted with real form and
texture rather than dissolved in haze (the grain of stone, the tongues of a flame, the folds of
a shawl, clean edges where the light catches them); the glow gathered close behind the
subject, honey-gold (#DBA955) to pale gold (#F6E1B5) close to it; low, torn layers of cloud at
its foot in ochre, bronze and umber, brown pigment pooled in their folds, with the hard edges
and blooms of watercolour drying on paper; plum and violet clouds loosely painted round the
glow. Where it belongs, one fine line of old gold drawn with a single stroke of the brush in
the light (a halo, an arc), never a frame.

Keep from the first: one small subject low and to the right (its centre about three-fifths
across and three-fifths down, about two-fifths of the picture's height), the left third and
the top empty night, nothing reaching the edges.

Edges: not the second painting's night but this one's: the outer fifth of the picture on every
side one perfectly flat, even colour, exactly #0D0713 (red 13, green 7, blue 19), with no
clouds, texture, paper grain, vignette, frame or border.

No text, no letters, no faces, no moon, no stars, no buildings.
```

## Style B: the Shivalinga's manner with the night's colours

Style A and Prompt 1 together. Attach the scene's current painting first, the Shivalinga
second, and (after the first result) the first new result third. Paste Style A, replace its
first paragraph's last clause ("and its colours: amber and gold light on a violet night") with
"but with new colours, as one painting in a set that tells the night from dusk to dawn like a
storyboard", and add after `THIS PAINTING:` the line `ITS COLOURS: [the moment's colours from
Prompt 1's table]`, plus this sentence before "Keep from the first": `The moment's colours glow
in the light and the mist close to the subject, deepening into plum and violet as the mist
spreads; gold stays the light.`

---

## Check before sending

- The outer band on all four sides is one smooth, flat near-black violet (#0D0713), with no
  clouds, grain or rim. (Results so far land near #1B0E22; on the page the painting dissolves
  before its edges, so a hair off is fine; a visible box is not.)
- The subject sits low and to the right, about two-fifths of the height, the left third empty.
- The colours are the moment's own but still one night: the mist deepens into plum and violet
  away from the light.
- No faces: the figures stay silhouettes.

## Saving results

Name each after the prompt and the moment, then the generator's title in lower case with
dashes: `p1-abhishekam-rose-dusk-over-the-linga.png`, `styleA-yagya-…png`. Note what worked
under **Results** below, or tell the web team; a chosen one is graded and put on the page as
the others were.

## Results

None yet.
