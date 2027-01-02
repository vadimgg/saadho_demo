# The Diksha page, in several designs

Each design is a whole page for `/diksha` (initiation by Gurudev). It is a folder of its own, `pages/<name>/`, and takes nothing from another
design: what two would share is in `given/`, or in the site. Until a builder draws it, each folder holds a stand-in, `given/Bare.jsx`: every word, bare.
The five: `line`, `moon`, `vow`, `home`, `hand`; each one's idea is its `notes` line in `piece.jsx`, and its builder is given the longer written direction.

## Adding one

1. `pages/<name>/<Name>.jsx`, its component as the default export (`pages/line/Line.jsx`), and beside it its CSS, which it
   imports. The folder makes it a version; other files in it are its own parts. Class names begin with the design's name.
2. In `piece.jsx` its name under `names` and a sentence or two under `notes`, in plain words, for the owner (written out there, because the playground reads them before it loads anything). One that
   changes a part of the picked page also has a line in `changes`: which part, and in five to eight words what is different (`tools/pieces.js`). One without a `part` there is a design of its own.
3. A page that wants a colour or marks of its own says so beside its component:

       export const theme = 'dusk';       // unless the address asks for another (?theme=)
       export const marks = 'leaf-gold';  // the set Ornament draws with; left out: the brush's own

A variation of a design may take that design's page and give it other pictures (`pages/ridge-painted/`: `RidgePage` from `ridge`, its own `pictures.js`), or take its parts and grounds and compose anew (`pages/ridge-day/`).
One that changes more than pictures has its own composition and takes the rest of that design's parts (`pages/ridge-crown/`: the moon in the morning sky, and a last dawn of its own).
`pages/ridge-sky/` composes its page anew (`SkyPage`), with
the first screen, the mist and the pictures of `ridge`, and lays words into the paintings themselves (`SkyHour`): it takes the same `paintings`.

`RidgePage` takes `polished` (default false): eight repairs of the walk's findings, on `<main class="ridge--polished">`. `pages/ridge/polished.css` says at its top which class or prop of a part is which, so that a page of its own can take some of them
(`DkKnow` `top`, `DkInitiation` `clear`, `DkClosing` `bySense`, `RidgeHero` `goldLine`; their defaults change nothing for any other version).
A variation of a design may take that design's page and give it other pictures (`pages/ridge-painted/`: `RidgePage` from `ridge`, its own `pictures.js`).
`pages/ridge-true/` is `ridge` with its mountains in the shape of the real ones: `paint/drawing.json` is the drawing, `paint/range.py` paints the morning from it and the other hours from the morning.
`pages/ridge-face/` is `ridge` with another Sacred Initiation (`FaceInitiation`): Shiva and Shakti over the mountains of the night, in several pictures of one light, all made by its `paint/face.py`.
`pages/ridge-vibhuti/` is `ridge` with another "What is Diksha?" (`RidgePage` `what`, `DkMoon` `scene`): the full moon in painted clouds wanes, and three lines of ash shine where it stood (`VibhutiSky`). Its pictures are made by its `paint/vibhuti.py`, its times are in `vibhutiWay.js`.
`pages/ridge-remains/` is `ridge` with another "What is Diksha?" (`RemainsWhat`): one painting of clouds in two lights, the true moon between them, which wanes as one scrolls, and three strokes of ash that stay (`remainsLight.js`; its pictures: `paint/remains.py`).
`pages/ridge-ash/` is `ridge` with another “What is Diksha?” (`AshWall`): a moon of ash on stone, and three fingers that make Shiva's three lines of it. `paint/ash.py` paints the rock and works out how much ash lies where before and after,
and where each finger goes; `ashPainter.js` (WebGL 2) draws every moment of it from that; `useHand.js` says when.
`pages/ridge-own/` is `ridge` with another "What is Diksha?" (`OwnWhat`): one sheet painted three times over by its own brush, `paint/oil.py` (hairs, wet paint, light on its thickness) and `paint/night.py`, and a map that
says when each stroke comes, so that the page can lay them again (`paintedOver.js`).

`pages/ridge-own-plays/` and `pages/ridge-own-scroll/` are that page, its painting lying still under the first screen, which goes up from it (`pages/ridge-own/flow/`). They differ in one file each, the pace: `byItself.js` goes by the clock, `byScroll.js` by the scrolling.

`pages/ridge-own-page/` is the whole page by that hand (`RidgeOwnPage.jsx` says what it is made of; `pace` chooses the clock or the scrolling). `paint/range.py` paints the real range of `ridge-true` in the oil of `ridge-own`,
`paint/marks.py` what is hardly more than a ground: the night thinning out over the paper, the strokes of ash. Each hour stands at another place before the range (`VIEWS`): `PaintedPath`, `PaintedHour` (evening, dawn) and `PaintedLight`, which is the night twice, without the light of the initiation and with it, one over the other.
Its thread is the ash: left where the moon was, then the ground under the three steps, then on the stone of the last words, which is the site's own painting.

Taking one out: delete the folder and its two entries. (The loader is `tools/shared/pageVersions.jsx`, as for the Seva and Donate pages.)

    export default function Line({ words }) { … }

## What it is given

`words`: every word of the page, by section; `given/words.js` says what each has. Never write a word of the page in a design. Things to know:
the remembrances are `{ first, rest }` (a short sentence, then what it means); the three lines of the rebirth are three entries; a step's
`step` is "Step 1" without the document's colon; "Button:" isn't there; `guru.lead`/`text` and `request.back` are divided where the sentence breaks.
A link is `{ label, href }`. The first button goes to `#path`: give the section of the path `id="path"`.

## The parts of the third round: `given/parts/`

The six designs of the third round (`beside`, `place`, `thread`, `mark`, `seen`, `bow`) place these and bring only their special part. Each is one component and its own `dk-*.css`;
they are given `words.<section>` and take photographs and paintings as props (the builder brings them: `{ src, width, height, alt, position }`; a painting also `focus: { x, y }`, `night`).
The five older designs don't use them. Photographs given are placeholders.

| Part | Props |
| --- | --- |
| `DkHero` | `words` (hero), `know`, `photo` (with `position`, `positionNarrow`, `lift`), `align` `start`\|`centre`\|`end`, `titleScale` 1.3, `mark`. Gold line kept on a phone, of the facts only the names |
| `DkWhat` | `words` (what), `painting?`, `vow` `lamp` (Hindi gold above, English over the lamp) \| `pairs` (each sentence Hindi gold, English under, the name signed) |
| `DkMoon` | `words` (what): the real moon comes up as one reaches it; first all the Hindi, the declaration in gold, then all the English, no name. `layout` `under` (between broken clouds, words under it) \| `left` (very large, cut by the right edge, words at its left) \| `beside` (small, up from behind the mountains, Hindi left and English right) \| `between` (Hindi, the moon in a breath of warm light, English). `size` 1, `place` `{ x, y }`, `sky` (another layout's, or a picture of clouds), `range` (a picture before the moon; no sky in it). For the slate night of `dusk`. Where its pictures are from, and their licences: `given/parts/moon/pictures.js` |
| `DkWelcome` | `words`, `photo`, `form` `letter` (centred, photograph full width at its foot) \| `sheet` (photograph left, words right) |
| `DkPath` | `words` (path), `drawings` (`petals`, `seed-to-lotus`, none), `backdrop` (painted ground), `ground`. `id="path"` |
| `DkPrayer` | `words`, `form` `line` \| `beside` (heading left, three right), `surface` for `beside`, `drawings` for `line` |
| `DkGuru` | `words` (guru), `request`, `photo`, `side` `start`\|`end`, `sign` (RequestButton's), `dark` (0.9), `onActiveChange`. The dark under the gold is deep |
| `DkKnow` | `words` (know), `form` `row` (three in a row, centred; `surface` `night`\|`sand`\|`paper`) \| `columns` (title and link left, the three at the right; `surface`, `sheet` lays it on a soft sheet) \| `night` (left-aligned under a hairline, gold names, on the page's night) |
| `DkRemember` | `words` (remember), `surface`: the cards to leaf through, without flames |
| `DkInitiation` | `words`, `form` `shrine` (+ `painting`, `from` `night`\|`deep`: begins in the page's night or its darkest place; `scene`: an element of the design's own in the painting's place, `pages/ridge-linga/`) \| `clay` (+ `surface` `sand`\|`dawn`\|`paper`, `foot`), `rebirth={false}` leaves the rebirth to the design |
| `DkFaq` | `words` (faq), `surface` `night`\|`sand`, `painted` (night: on `--night-painted`); the line "For anything else, write to …" is a line of its own under the questions |
| `DkClosing` | `words` (closing), `painting` (`linga-no-ring`): ProgramClosing |

The fourth round's four designs (`ridge`, `dawn`, `gold`, `lamp`, first versions) are made of these, and the two below, for a page in `theme = 'dusk'`. Every night after the first screen's is `--night-painted` (so that two meet with no edge, no hairline); the slate painting of the pillar is `golden-pillar-slate` (`assets/paintings/`, the same size as `golden-pillar`, in colour only):

| Part | Props |
| --- | --- |
| `DkGaze` | `words` (guru), `request`, `photo` (`{ …, eyes: { x, y }, face }`: the place of his eyes and how wide his face is), `side` `start`\|`end`, `top`, `bottom` `night`\|`straight`, `sign`. One screen high, he is there from the start: nothing opens, no script follows the scroll. Face 17vw at 62vw / 38svh, the words 28rem; on a phone he is above |
| `DkLit` | `words` (remember), `photo` or none, `form` `band` (full width at the top, straight upper edge) \| `middle` (54vw in the night, `mix-blend-mode: lighten`, no edge), `surface` `night`\|`deep` (deepens to the darkest place, `--dk-night-deep` 34% black)\|`sand`\|`paper`. Each sentence grows gold as one comes to it |

`ridge-voice` sets what is spoken large. Its means are in the parts, each left out by default: `DkSpoken` (a sentence that grows light, gold first; several in turn: `useSpoken`), `DkMoon` `titleSize`, `children`
(the declaration as the page sets it), `DkWelcome` `isCallLarge`, `DkPrayer` `form="row"`, `DkGaze` `isLeadSpoken`, `DkLit` `size="large"`, `DkInitiation` `voice`, `RidgeHero` `goldLine="large"`.

`given/pictures.js` has the pictures of these four pages by name (`pictureOf`), the place of his eyes (`GAZE`) and the pillar (`PILLAR`).

`given/nights.css` has the three nights `earth`, `ember`, `grove` (`:root[data-theme='…']`, all that `nightfall` sets). A page that wears one imports it and exports its name:
`import '../../given/nights.css'; export const theme = 'earth';`. Nothing of it is in `src/styles/`.

## The window of the request: `given/RequestButton.jsx`

    <RequestButton words={words.request} sign={({ isConfirmed, index }) => <MySign on={isConfirmed} />} />

It is the button "Offer your request for Diksha" and the site's sheet (`UnfoldSheet`) that unfolds out of it: three real checkboxes, each a whole row (≥ 44px) with the step's name on a line of its own over its sentence, then a stand-in
for the request form on the same sheet. A design draws only its own sign for each row (`sign`; without it, the site's tick), by CSS from its own folder:
`.request-row`, `.request-row__sign`, `data-confirmed`. "Continue to the request form" can always be focused; pressed too soon it marks the rows
that are missing (`aria-invalid`, as the forms here do) and focuses the first. "See the three steps" stands in its sentence (its line close under the words, no gap) and closes the window and scrolls to `#path`. Esc, the cross, a press outside and
a pull down on a phone close it, and empty it for the next time. `onActiveChange(isOpen)` tells the page; other props go to the `Button`.
**The stand-in is a draft:** the document has no questions for the request form; it asks name and email (the site's words, `content/forms/shared.yaml`), its last button says what
the Mahashivratri form's does, and closing is all it does: nothing is sent.

## The pictures

In `assets/images.yaml`, used by name (`<Photo photo={await photoNamed("gurudev-silent")} />`, `paintingNamed`). None has "Diksha" in its alt: there is no photograph of a ceremony; the paintings have no alt text.

| Name | Shows |
| --- | --- |
| `gurudev-silent` | Gurudev, black and white, eyes closed, face lifted (1706 × 2560) |
| `gurudev-speaking` | at a microphone, eyes lowered (2560 × 1707) |
| `garden-satsang` | Gurudev smiling in the garden |
| `gurudev-folded-hands`, `folded-hands-close` | Gurudev with folded hands (2000 × 1334; 2022 × 1707, a close cut) |
| `sangha-bow` | a man bowed into his folded hands, a woman beside him (2560 × 1707) |
| `sangha-greeting` | two people greeting with folded hands (2000 × 1334) |
| `glimpse-swayambhu` | the Linga with lamps lit (1200 × 1500) |
| `glimpse-offering`, `offering-hand` | the hand and the falling golden dust (1707 × 2560) |
| `seva-circle`, `seva-serving` | hands over a fire (1248 × 1280); hands serving food (1549 × 1033). **Both are small** for an upright cut: about 620 × 775 px at best |
| `sadhana-still`, `satsang-hero`, `seva-tree` | the woman on the brick steps; Gurudev in the garden with listeners; the thread round the tree |
| `shiva-shakti-linga`, `shiva-shakti-face` | the two paintings without their gold ring: Shiva and Shakti as one Shivalinga with a thin moon (1672 × 941); the half-Shiva, half-Shakti face (1678 × 937). Never mirrored |
| `linga-no-ring` | the Shivalinga that closes the program pages, without its ring (1280 × 775) |
| `golden-pillar` | a pillar of golden light over dark mountains, on plum (1672 × 941) |
| `moon-full`, `moon-gibbous`, `moon-half`, `moon-thin`, `moon-dark` | the moon, transparent, 900 × 900 each; the lit side at the left. Never mirrored |

Not there: Gurudev by the fire (`home`'s first screen) exists only as `flow-dhyan`, 768 px: the original is needed.

## What to mind

- **The owner's rule: no temple shapes, and no circles around photographs.** (The moon is a picture of the moon: that circle is its own.)
- There is no header here: leave `--nav-h` free at the top.
- The rules of the site hold (AGENTS.md, 1 to 7): words in `given/`, type by role classes, tokens, `.page-part`, motion by tokens and `--motion`, keyboard and `aria-*`.
- Only its own CSS is loaded where a design is shown, but all of them are with `version=all`.

## Seeing it

As a real page: `/playground/diksha-page?version=<name>&tools=0`. Beside the others: `/playground/diksha-page?version=<name>`; `&room=phone`, `tablet`, `laptop`, `all` or a width.
