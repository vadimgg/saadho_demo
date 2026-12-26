# Type sizes and line spacing

Every size is defined once, in `src/styles/tokens.css` (`--type-<role>-*`), and worn through its class in `src/styles/base.css`. Sizes run fluidly from a 360px phone to a 1440px laptop. Serif is **Literata**, sans is **Plus Jakarta Sans**, Devanagari is **Noto Serif Devanagari**. Colour is not part of a role (see the colour rule at the end).

**Line spacing** is a unitless multiple of the font size (a `1.5` at 18px is 27px between baselines). Reading text (sans) is 1.5; the serif lines are tighter the larger they are; labels are one line of capitals at 1.3.

To change a size or a line height, change its `--type-<role>-size` / `--type-<role>-lh` token; nothing else carries one. The few places that set their own are listed under "Set by the component" below.

## 1. The roles

| What | Role (class) | Face | Phone → laptop | Line height | Used for |
| --- | --- | --- | --- | --- | --- |
| H1, hero title | `t-display` | serif 400 | 41 → 72px | 1.1 | the page hero's title |
| H2, section heading | `t-title` | serif 400 | 28 → 42px | 1.15 | every section's title |
| H3, long section heading | `t-title-s` | serif 400 | 28 → 32px | 1.2 | a long section title: "The Grace pours on the Great Night…", "MahaShivRatri, the Night of Grace" |
| Quote, large | `t-statement-l` | serif 400 | 22.4 → 28.8px | 1.3 | large quotes |
| Quote, medium | `t-statement-m` | serif 400 | 20.8 → 26px | 1.35 | quotes ("The Purpose of every incarnation…"), the hero byline (hidden on phones) |
| Quote, small | `t-statement-s` (`-xs`) | serif 400 | 17px | 1.4 | small quotes, the hero's fact values, the footer line |
| Card / step heading | `t-heading` | serif 400 | 19.2 → 24px | 1.3 | dates and process titles ("Initiation"), FAQ questions |
| Large card heading | `t-heading-l` | serif 400 | 22.4 → 26px | 1.25 | the six gifts' names |
| Paragraph highlight | `t-highlight` | serif 400 | 20px | 1.45 | "Together, the five syllables…", the gifts' closing line, a syllable's reading |
| Paragraph | `t-lede`, `t-body` | sans 400 | 17 → 18px | 1.5 | paragraphs, FAQ answers, the Sangha quotes |
| Card description | `t-body-l` | sans 400 | 20px | 1.45 | what each of the six gifts says, the hero lede (17px on phones), the Great Night band's words |
| Small text | `t-body-s`, `t-meta` | sans 400 | 15px | 1.55 | sub text, notes, the fact lines under the hero values, footer links |
| Eyebrow, labels | `t-label` | sans 600, caps | 12px | 1.3 | eyebrows, buttons, "Day 1" labels, tabs, the Sangha names (tracking 0.16em) |
| Author name | `t-author` | sans 600, caps | 14px | 1.3 | the name under a quote (tracking 0.14em) |
| Signature | `t-signature` | script | 40px | | a quote signed in the script |

## 2. Set by the component (not by a role)

| Where | Face | Phone → laptop | Line height | Why it is its own |
| --- | --- | --- | --- | --- |
| Closing vow ("For twenty-one days, …") | serif 400, upright | 19.3 → 24px | 1.45 | the heading size in the page's serif; the lines follow one another with no gap, at the page's own line height; the rust line is upright too |
| Sangha quotes (English) | sans 400 | 17 → 18px | 1.5 | `t-body`, in the paragraph ink |
| Sangha quotes (Hindi) | Devanagari 300 | 19.1 → 20.2px | 1.7 | 1.12 × the body size: Devanagari sits smaller than Latin at the same size, and its tall marks need room |
| Schedule session names ("The Initiation") | sans 600 | 17 → 20px | 1.3 | the heading's size in the sans, semibold, in the quieter ink |
| Hero lede on phones | sans 400 | 17px | 1.45 | a shorter line (`ledeNarrow`) at the body's size; the full line is 20px on a laptop |
| Mantra syllable (large Devanagari) | Devanagari 400 | 46 → 73px | 1.1 | the figure of the section |
| Mantra section title (ॐ नमः शिवाय) | Devanagari 700 | 45 → 67px | 1.05 | the section's title |
| Mantra element (Earth, Water…) in the reading | serif 400 / Devanagari 400 | 28 → 32px / 32 → 37px | 1.2 | a reading's name and its Sanskrit |
| Quotation mark icon | SVG | 22px wide on phones, 32px on a laptop | | drawn, not typeset |

## 3. Measured on the Panchakshari page

Read from the live page (computed styles) at **1440px** and **390px**. Line height is shown in px, with the multiple of the size under it.

### Header, hero and facts

| Element | Face · weight | Laptop | Phone |
| --- | --- | --- | --- |
| Navigation links, buttons, tabs | sans 600 caps | 12px / 15.6px (1.3) | 12px / 15.6px (1.3) |
| Hero title | serif 400 | 72px / 79.2px (1.1) | 40.9px / 45px (1.1) |
| Hero byline "With Gurudev Sri Anish" | serif 400 | 26px / 35.1px (1.35) | hidden |
| Hero lede | sans 400 | 20px / 29px (1.45), the full line | 17px / 24.7px (1.45), the shorter line |
| Fact values (dates, "30 mins everyday") | serif 400 | 17px / 23.8px (1.4) | 17px / 23.8px (1.4) |
| Fact lines under them | sans 400 | 15px / 23.3px (1.55) | 15px / 23.3px (1.55) |

### Sections

| Section | Element | Laptop | Phone |
| --- | --- | --- | --- |
| **Why this Sadhana** (night) | eyebrow | 12 / 15.6 (1.3) | 12 / 15.6 (1.3) |
| | heading (`t-title-s`) | 32 / 38.4 (1.2) | 28.1 / 33.7 (1.2) |
| | paragraph | 18 / 27 (1.5) | 17 / 25.5 (1.5) |
| | quote (`t-statement-m`) | 26 / 35.1 (1.35) | 20.9 / 28.3 (1.35) |
| | author | 14 / 18.2 (1.3) | 14 / 18.2 (1.3) |
| **The Panchakshari Mantra** | title, Devanagari | 67.2 / 70.6 (1.05) | 45.4 / 47.7 (1.05) |
| | title, Latin "Om Namah Shivaya" | 32 / 38.4 (1.2) | 28.1 / 33.7 (1.2) |
| | intro and lede (`t-lede`) | 18 / 27 (1.5) | 17 / 25.5 (1.5) |
| | highlight | 20 / 29 (1.45) | 20 / 29 (1.45) |
| | syllable sound | 26 / 35.1 (1.35) | 17 / 23.8 (1.4) |
| | element label | 14 / 18.2 (1.3) | 12 / 15.6 (1.3) |
| | reading name | 32 / 38.4 (1.2) | 28.1 / 33.7 (1.2) |
| | reading (both halves) | 20 / 29 (1.45) | 20 / 29 (1.45) |
| **What You Receive** (night) | heading | 42 / 48.3 (1.15) | 28.4 / 32.7 (1.15) |
| | gift name and lead | 26 / 32.5 (1.25) | 22.5 / 28.2 (1.25) |
| | gift description | 20 / 29 (1.45) | 20 / 29 (1.45) |
| | closing line | 20 / 29 (1.45) | 20 / 29 (1.45) |
| **Twenty-one days Sadhana** | heading | 42 / 48.3 (1.15) | 28.4 / 32.7 (1.15) |
| | step label | 12 / 15.6 (1.3) | 12 / 15.6 (1.3) |
| | step title | 24 / 31.2 (1.3) | 19.3 / 25.1 (1.3) |
| | step text | 18 / 27 (1.5) | 17 / 25.5 (1.5) |
| **MahaShivRatri** (night) | heading | 32 / 38.4 (1.2) | 28.1 / 33.7 (1.2) |
| | words | 20 / 29 (1.45) | 20 / 29 (1.45) |
| **From the Sangha** | heading | 42 / 48.3 (1.15) | 28.4 / 32.7 (1.15) |
| | quote, English | 18 / 27 (1.5) | 17 / 25.5 (1.5) |
| | quote, Hindi | 20.2 / 34.3 (1.7) | 19.1 / 32.4 (1.7) |
| | name | 12 / 15.6 (1.3) | 12 / 15.6 (1.3) |
| **Sadhana Schedule** | heading | 42 / 48.3 (1.15) | 28.4 / 32.7 (1.15) |
| | day label | 12 / 15.6 (1.3) | 12 / 15.6 (1.3) |
| | date | 24 / 31.2 (1.3) | 19.3 / 25.1 (1.3) |
| | time | 18 / 27 (1.5) | 17 / 25.5 (1.5) |
| | session name (sans 600) | 20 / 26 (1.3) | 17.1 / 22.2 (1.3) |
| | session text | 18 / 27 (1.5) | 17 / 25.5 (1.5) |
| | note title (highlight) | 20 / 29 (1.45) | 20 / 29 (1.45) |
| | note text, "Check the time…" link, call note | 15 / 23.3 (1.55) | 15 / 23.3 (1.55) |
| **Frequently asked questions** (night) | heading | 42 / 48.3 (1.15) | 28.4 / 32.7 (1.15) |
| | question on the card | 24 / 31.2 (1.3) | 19.3 / 25.1 (1.3) |
| | answer | 18 / 27 (1.5) | 17 / 25.5 (1.5) |
| | question chips, "Show all answers" | 15 / 23.3 (1.55) | 15 / 23.3 (1.55) |
| **Closing** | "Make the sankalp." | 42 / 48.3 (1.15) | 28.4 / 32.7 (1.15) |
| | the five lines of the vow | 24 / 34.8 (1.45) | 19.3 / 28 (1.45) |
| **Footer** | quote under the logo | 17 / 23.8 (1.4) | 17 / 23.8 (1.4) |
| | links, copyright | 15 / 23.3 (1.55) | 15 / 23.3 (1.55) |
| | column labels (Programs, Terms…) | 12 / 15.6 (1.3) | 12 / 15.6 (1.3) |
| **Phone bottom bar** | tab labels | | 9.2 / 12 (1.3) |

Sizes are in px, as `size / line height (multiple)`.

## 4. Colour of text

Colour is set by the section, never by the role. Each section carries `--section-ink` (headings), `--section-ink-2` (paragraphs) and `--section-accent` (eyebrows, key words, the held item). On the paper and sand: ink `#2a2019`, paragraph ink `#5c4b40`, accent the logo's rust `#8e3b2a`. On a night section: cream `#f5efe5`, muted cream `#bcc3c5`, and the accent is gold `#e0a640` for eyebrows and the held FAQ question. Gold is not used for text on the paper or sand, because it does not pass contrast there.
