# Icons: prompts by page

The site's painted icons, with the prompt for each set, ready to paste into ChatGPT or another
image generator. One folder per page, and in it one folder per set, holding its prompt
(`prompt.md`) and what it produced (`results/`). (Paintings have their own index:
[../paintings/README.md](../paintings/README.md).)

```
icons/
  README.md                       this index
  styles/                         the client's references, one folder per style (below)
  mahashivratri/
    registration-steps/
      prompt.md                   the prompt, its notes and its results
      results/                    every version generated from it
```

## Three styles, by where an icon goes

The page must stay consistent with the Panchakshari page, which uses each style in its own
place:

| Style | Where | On the Panchakshari page | References |
| --- | --- | --- | --- |
| **List: gold on teal** | Only a list section: a row of experiences, each its icon | The seven experiences in the gold carousel | [styles/list](styles/list/) |
| **Brush marks** | Small elements: marks between words, the bottom bar | The bottom bar's brushed icons | [styles/marks](styles/marks/) |
| **Watercolour on paper** | Figures in other sections: a step, an offering, a moment | The closing's Shivalinga in its halo | [styles/watercolour](styles/watercolour/) |

- **List:** gold brush on flat deep teal paper (about #0A2B34), each icon on a short double
  wave; the page lights it on its own ground.
  [golden-meditation-symbols-on-teal.png](styles/list/golden-meditation-symbols-on-teal.png).
- **Brush marks:** a few quick strokes of gold on dark brown paper (about #251100), no wave, no
  halo. [golden-brushstroke-spiritual-menu.png](styles/marks/golden-brushstroke-spiritual-menu.png)
  (the bottom bar's icons as the client brushed them),
  [golden-brushstroke-menu-and-close-icons.png](styles/marks/golden-brushstroke-menu-and-close-icons.png),
  [painterly-lotus-navigation-showcase.png](styles/marks/painterly-lotus-navigation-showcase.png),
  [warm-bronze-spiritual-icon-concepts.png](styles/marks/warm-bronze-spiritual-icon-concepts.png).
- **Watercolour on paper:** loose transparent washes of warm gold, amber and umber on warm cream
  paper (about #FEF2DC), each figure in a fine halo ring, fading into the paper.
  [watercolor-shiva-lingam-with-halo.png](styles/watercolour/watercolor-shiva-lingam-with-halo.png),
  [watercolor-shiva-lingam-with-halo-2.png](styles/watercolour/watercolor-shiva-lingam-with-halo-2.png),
  [sankalp-six-symbols-of-resolve.png](styles/watercolour/sankalp-six-symbols-of-resolve.png)
  (its titles are part of the reference only: no text is ever wanted).

Whatever the style, keep each set's ground flat and even, the icons apart and the same size,
and no text, so the web team can lift the paint off the ground and trace it into the page.

## The shrine: what to get right

Whatever the style, an icon of a sacred thing is drawn from the thing itself, as it is at the
ashram's shrine, and stays true to it in a few strokes:

- **The Shivalinga** is a natural stone (Swayambhu): taller than it is wide, irregular and
  leaning a little, never a smooth egg or a carved column. It stands on a wide, round base of
  black stone.
- **The tripundra** on it is three thick, slightly uneven bands of white ash, with one vertical
  stroke of vermilion drawn down through their middle (not a dot).
- **The rudraksha** is a round brown seed, deeply furrowed from pole to pole into segments, with
  a hole through its axis. The beads are strung on red thread into a mala that hangs round the
  Shivalinga; the guru bead is a little larger, with a tassel.
- **Around it:** garlands of marigolds and white chrysanthemums, a silver cobra rearing beside
  it, the copper kalash hanging above with a drop falling onto it, bilva leaves and fruit, clay
  diyas with small calm flames, and a thread of incense smoke.

The photographs, in the photo library:
[swayambhu-shiva-temple-9570ba04.jpg](../../assests/gurudev/swayambhu-shiva-temple-9570ba04.jpg)
(the Shivalinga in turmeric, its mala and the kalash, at night),
[6-9573-1973dbf0.jpg](../../assests/gurudev/6-9573-1973dbf0.jpg) (garlanded, the tripundra and
its vermilion stroke, the cobra, a diya),
[6-0032-cc51506c.jpg](../../assests/gurudev/6-0032-cc51506c.jpg) (turmeric offered over it, the
cobra close) and [6-9950-08ae4a4b.jpg](../../assests/gurudev/6-9950-08ae4a4b.jpg) (the
Maha-abhishekam, the kalash pouring).

## Trying versions, and sending the chosen ones

1. Save every version in the `results/` folder beside its prompt, named after the generator's
   title in lower case with dashes.
2. Say which icon you like from which version; one set can be built from several versions.
3. The web team traces the chosen icons (the scripts in `prototypes/scripts/`, given each new
   set) and puts them on the page.

## Mahashivratri 2027

| Set | Where it goes | Style | Status |
| --- | --- | --- | --- |
| [The registration steps](mahashivratri/registration-steps/prompt.md) | Registration & Participation, one for each step | Watercolour | To generate in this style; the earlier list-style result is kept |
| [The contribution's offering](mahashivratri/contribution-offering/prompt.md) | Over the contribution's amount | Watercolour | To generate in this style; the earlier list-style result is kept |
| [The night's moments](mahashivratri/night-moments/prompt.md) | The Sacred Flow of the Night, one for each moment | Watercolour | To generate in this style; the earlier list-style result was not used |
| [The marks](mahashivratri/marks/prompt.md) | Small marks: flame, rudraksha bead, tripundra, guru bead | Brush marks | Optional (the page's own brushed marks may do). One brush result, not liked; prompt revised from the real shrine |
| [The night's markers](mahashivratri/night-flow-markers/prompt.md) | The Sacred Flow's scenes study: the ember on the thread beside each moment, and the culmination's | Brush marks, in the concept's ember colour, on the section's night (#0D0713) | **On the study:** the client's ember and thread from the concept, traced |

In the scenes study, each of the night's moments is shown by a painting (the paintings'
index, [The Sacred Flow of the Night: the night's scenes](../paintings/README.md#the-sacred-flow-of-the-night-the-nights-scenes)),
so the night's moments need no figures there; the figures above are for the vigil.

## Panchakshari Naad Sadhana

Its seven experiences, generated before prompts were kept here, are in `assests/gold-icons/`
(`wellness-icons.png`, its lit repaint `wellness-icons-lit.png`, and `bowl-and-leaves.png`),
traced into `prototypes/src/paintings/gold-icons/`. Its watercolour icons are in
`prototypes/src/paintings/icons/`, its closing's Shivalinga is
`prototypes/src/paintings/linga-halo.svg`, and its bottom bar's icons were traced from
`assests/tab-brush/`.

## Adding a prompt

Copy a set's folder in the page's folder (its `prompt.md`, with an empty `results/`), choose its
style by where the icons go, change the icons, and add a row to its table here. Keep the style
paragraph, the ground and the "Check before sending" list.
