# Paintings: prompts by page

The watercolour paintings set into the site's pages, with the prompt for each, ready to paste
into ChatGPT or another image generator. One folder per page, and in it one folder per
painting, holding its prompt and what it produced. (Icons have their own index:
[../icons/README.md](../icons/README.md).)

```
paintings/
  README.md                          this index
  references/                        photos to attach as references (below)
  mahashivratri/
    why-this-night-linga-violet/     (on the page)
    why-this-night-pillar-tripundra/
      prompt.md                      the prompt, its notes and its results
      results/                       every version generated from it
```

## The one rule

Each painting is laid straight onto its page's night, so its edges must fade into **exactly**
that page's night colour. If the edges are even slightly lighter, darker, bluer or more
textured, a visible box shows around the painting on the page. Every prompt names the colour;
check it before sending.

| Page | Night colour |
| --- | --- |
| Mahashivratri 2027 | **#1D1427** (deep violet; red 29, green 20, blue 39) |
| Mahashivratri 2027, The Sacred Flow of the Night | **#0D0713** (the page's violet in shadow, the deepest hour the section's ground falls to; red 13, green 7, blue 19) |
| Mahashivratri 2027, the dawn: the daybreak's foot and the poem's paper | **#FCDEC1** (the dawn's warm peach paper; red 252, green 222, blue 193) |
| Panchakshari, and every page in the dusk theme | **#172024** (slate) |

## Trying versions, and sending the chosen one

1. Save every version in the `results/` folder beside its prompt, named after the generator's
   title in lower case with dashes: `golden-pillar-over-violet-mountain-wall.png`.
2. Note what worked under the prompt's **Results** heading, or tell the web team and we add it.
3. When one is chosen, the web team copies it to `assests/paintings/<page>/`, makes the web copy
   and puts it on the page.

Results generated so far measure about #1C0E27 at their edges (the Shivalinga on the page
measures #1D1122), a hair off Mahashivratri's #1D1427: the prompts may keep asking for #1D1427,
since the generator lands near these instead. On the page the painting dissolves into the night
before its edges, so the difference is not seen; correct it only if a box shows.

## References

Photos to attach for a place's look, in [references/](references/):

- [maxresdefault.jpg](references/maxresdefault.jpg): Dharamshala under the Dhauladhar, the
  broad wall of snow summits above forested slopes in mist: the mountains the pillar prompts
  ask for. It has "DHARAMSHALA HIMACHAL" lettered across it, so add "ignore the lettering in
  the reference" to the prompt.
- [mountains-_1779055112265.jpg](references/mountains-_1779055112265.jpg): Machapuchare (the
  Fishtail, in Nepal), in daylight. Its forested ridge in front is useful, but its single
  pyramid peak is not the Dhauladhar's wall: use it for the foreground only.
- [sacred-flow-of-the-night.png](references/sacred-flow-of-the-night.png) and
  [saadhos-sacred-sunrise-timeline.png](references/saadhos-sacred-sunrise-timeline.png): the
  client's concept for The Sacred Flow of the Night, six phone screens: a painted scene under
  each moment, an ember on the thread beside each name, and the dawn running into the poem's
  paper. For the idea and the composition only: its plum ground is lighter than our night,
  and its words and buttons are not ours.

## Mahashivratri 2027

### Why this night (The Great Night of Shiva)

One painting, set between the section's title and Gurudev's words.

**The chosen direction: the pillar of light**, over the Himalaya as they are above Dharamshala
(the Dhauladhar, as in the painted footer), with one abstract symbol of Shiva: no face, no
figure.

| Prompt | What it shows | Status |
| --- | --- | --- |
| [The Shivalinga on the violet night](mahashivratri/why-this-night-linga-violet/prompt.md) | The stone linga with the tripundra and a vermilion mark, a fine gold ring and golden mist at its foot, on the page's violet night | **On the page now** (no prompt was kept; this one is written from the result) |
| [The pillar of light (Jyotirlinga)](mahashivratri/why-this-night-jyotirlinga/prompt.md) | An endless column of gold light rising from the Himalaya: the story of the night | 4 results; the first is the style reference for the variants |
| [The pillar wears the tripundra](mahashivratri/why-this-night-pillar-tripundra/prompt.md) | Three bands of light across the pillar, and a bindu | **1 result: the Dhauladhar and Shiva's mark, as asked**; the strongest so far |
| [Shiva's locks in the mist](mahashivratri/why-this-night-pillar-locks/prompt.md) | Mist flowing from the pillar like matted locks, the tripundra faint: result 2, refined | **3 results**: the locks kept abstract, the bands soft; version 3 the quietest |
| [The pillar opens into the third eye](mahashivratri/why-this-night-pillar-third-eye/prompt.md) | An almond of light where the pillar fades | Variant to try |
| [The pillar becomes the trishul](mahashivratri/why-this-night-pillar-trishul/prompt.md) | Three soft prongs of light at its top; the boldest | Variant to try |
| [The pillar rising from a linga of light](mahashivratri/why-this-night-pillar-linga/prompt.md) | The Jyotirlinga: a Shivalinga made only of light | Variant to try |

**Earlier ideas**, kept for the record:

| Prompt | What it shows |
| --- | --- |
| [Grace on the valley](mahashivratri/why-this-night-valley/prompt.md) | The ashram's valley by night, a soft light coming down onto it |
| [Nandi before the Shivalinga](mahashivratri/why-this-night-nandi/prompt.md) | Shiva's bull gazing at the glowing linga: darshan |
| [Ganga falling from the night](mahashivratri/why-this-night-ganga/prompt.md) | A thread of luminous water falling onto the snow peaks |
| [The Maha-abhishekam](mahashivratri/why-this-night-abhishekam/prompt.md) | The kalash pouring onto the Shivalinga (the hero photo's subject) |
| [The third eye](mahashivratri/why-this-night-third-eye/prompt.md) | The tripundra with the third eye awakening |

On the page now: the Shivalinga on the violet night (`prototypes/src/paintings/linga-glow-violet.png`,
from `assests/paintings/mahashivratri/`), while the pillar paintings are explored.

### The Sacred Flow of the Night: the night's scenes

On the page now (the flow's `scenes` design, the poem's `prayer`), from the client's concept (in [references/](#references)): a small painted scene by each
moment of the night, then the daybreak at the section's foot, which runs on into the poem's
dawn. One set: every scene has its subject small, low and to the right (its centre about
two-thirds across and three-fifths down), the left third empty night so the words can lie over
it, and its edges the section's night, **#0D0713**. The first two results are the set's style
references; attach them to each new one.

| Moment | What it shows | Status |
| --- | --- | --- |
| [Maha-abhishekam](mahashivratri/night-flow-abhishekam/prompt.md) | The Shivalinga, a golden stream falling onto it out of the dark | **2 results**; *Quiet stone in golden waterlight* on the page |
| [Yagya in the Shiva Temple](mahashivratri/night-flow-yagya/prompt.md) | A low stone fire altar, a calm flame and its smoke | **1 result, on the page** |
| [Satsang with Gurudev](mahashivratri/night-flow-satsang/prompt.md) | Gurudev in a pool of gold light, the Sangha seated round him | **1 result, on the page** |
| [Kirtan](mahashivratri/night-flow-kirtan/prompt.md) | A circle of seekers round a drum, the chant rising as warm mist | **1 result, on the page** |
| [Dhyan / Meditation](mahashivratri/night-flow-dhyan/prompt.md) | One figure in meditation, in a soft amber glow: the quietest | **2 results, the amber one on the page** |
| [Maha-prasadam](mahashivratri/night-flow-prasadam/prompt.md) | Bowls of glowing prasadam, steam rising | **1 result, on the page** |
| [Sacred Culmination at Sunrise](mahashivratri/night-flow-sunrise/prompt.md) | First light in a fold of the mountains, still small in the dark | **1 result, on the study** (`?daybreak=apart`); the page has its sunrise in the daybreak |

And the two grounds the night ends in, each from edge to edge:

| Where | What it shows | Status |
| --- | --- | --- |
| [The daybreak](mahashivratri/night-flow-daybreak/prompt.md) | The flow's foot: the night at its top, clouds catching the dawn, the dawn's paper (#FCDEC1) at its foot; or the sunrise in it too, in place of the culmination's scene | **3 results**: the sunrise in it **on the page**; painted wide on the study (`?daybreak=wide`); the clouds alone on the study (`?daybreak=apart`) |
| [The poem's dawn](mahashivratri/grace-of-shiva-dawn/prompt.md) | In the Grace of Shiva: the dawn's paper, low mountains in rose and lilac along its foot, the sun between them | **2 results**: on the page (under the prayer card); painted wide, the sun risen higher, on the study (`?daybreak=wide`) |

A moment without a painting is drawn without one, and without the daybreak the flow's foot is
a glow. The thread's embers are an icon set: [the night's markers](../icons/mahashivratri/night-flow-markers/prompt.md).

### The Sacred Flow of the Night: in more colour (a storyboard)

The same six scenes repainted so each moment has its own colours and, read down the section,
they tell the night from dusk to dawn: one folder with the section's snapshots, the scenes and
the daybreak as they are on the page, and the "Why this night" Shivalinga as a style reference.

| Prompt | What it tries | Status |
| --- | --- | --- |
| [The night's colour journey, and its variants](mahashivratri/night-flow-storyboard/prompt.md) | Four colour arcs (dusk to dawn; the ritual's pigments; jewel lamps; the whole storyboard on one sheet) and two style variants in the manner of the Shivalinga, same composition | Prompts to try |

### The Sacred Flow of the Night: the vigil (on the page)

| Idea | What it shows | Status |
| --- | --- | --- |
| [Dawn over the Dhauladhar](mahashivratri/night-flow-dawn/prompt.md) | First light on the ridge, behind the night's culmination | Optional: the section already draws its dawn as a glow |

### Registration & Participation Process

The client's own painting; no prompt was kept. It is painted on the page's cream paper rather
than the night, so its edges are the paper (about #FAF2E0 against the page's #FEF2DC) and
dissolve into it with no box.

| Painting | What it shows | Status |
| --- | --- | --- |
| `assests/paintings/misty-mountain-panorama.png` (1672 × 941) | The Himalaya in mist on cream paper, very pale: soft white snow peaks over grey-blue ridges and clouds, the empty sky above them half the painting | **On the study** (`?process=path-misty`): along the registration's foot, the steps over it (`prototypes/src/paintings/process/misty-mountains.webp`) |

## Panchakshari Naad Sadhana

Painted before prompts were kept here; no prompts recorded. In use, in `prototypes/src/paintings/`:
`linga-glow-dusk.png` (the invitation's Shivalinga), `ardhanarishvara.png` (its chosen
alternative), `tripundra-mist-dusk.png` (the rhythm's last step) and `linga-halo.svg` (the
closing, on paper).

## Adding a prompt

Copy a prompt's folder in the page's folder (its `prompt.md`, with an empty `results/`), change
what it shows, and add a row to its table here. Keep the edge colour and the "Check before
sending" list.
