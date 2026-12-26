# The talks: how their files are made

The talks are plain files: `content/talks/<slug>.yaml` (one per talk), `content/transcripts/*.yaml`
(what is said), `assets/talks/<slug>.avif` and `<slug>-square.avif` (the pictures), and
`content/site/taxonomy.yaml` (the topics and tags). The build checks all of them and stops, naming
the file, at a mistake. These three scripts make the files; an editor may then change any of them.

Each command is given as `make …` and as the plain `node …` it runs (`make` needs Xcode's licence
accepted on a Mac: `sudo xcodebuild -license`).

## The spreadsheet → the talks' files

    make talks-import SHEET="archive/docs/Video posts import.xlsx" ARGS="--facts facts.jsonl --captions captions/auto"
    node scripts/talks/import.js "archive/docs/Video posts import.xlsx" [--facts <jsonl>] [--captions <folder>] [--dry]

* A talk is found by its YouTube id. A new one gets a new file; one that is there is **never
  overwritten**: where the file and the sheet say different things, the differences are printed.
* `--update <slug> --fields tags,summary` takes the sheet's words for those fields of that talk.
* A row that is gone from the sheet is only reported.
* It ends with a list of slugs and dates to paste into the sheet's empty "Slug" and "Imported on"
  columns. A slug written in the sheet wins over one made here.
* The title loses its tail ("| Gurudev Sri Anish", "Mustard Seeds", …); a tail worth keeping goes to
  `subtitle`. The summary and the questions come from the description. Hindi in a slug is written in
  Latin letters as people type it. A slug, once a talk has it, is fixed: the address `/talks/<slug>`.
* The language is YouTube's (`--facts`: a file of what yt-dlp said of each film), unless the title
  says English or Hindi; where the captions are English written in Hindi letters the talk is English.
  `--ask-youtube` asks YouTube itself for the films not in the file, one at a time, slowly.

## The pictures

    make talks-stills            node scripts/talks/stills.js [slug …] [--again]

For each talk, one of YouTube's three plain frames of the film (never the lettered thumbnail): the
one with a face of a good size, little lettering, not dark, not soft (the faces and lettering are
found by macOS's Vision, `see-faces.jxa`, so this runs on a Mac). It makes a wide picture
(1280 × 720) and a square (360 × 360) cut around the face, both AVIF, about 21 KB and 7 KB each;
all 449 talks come to 12 MB. Frames are kept in `node_modules/.cache/talks/stills`.

Where another frame is better, put `still: 2` (1, 2 or 3) in the talk's file and run it again with
`--again <slug>`. 32 talks have one (frames that were a slide, an end card, a stranger, stock film).

## The transcripts

    make talks-transcripts ARGS="--auto <folder> --uploaded <folder>"
    node scripts/talks/transcripts.js --auto <folder> --uploaded <folder> [slug …] [--again] [--dry]

`--auto` has YouTube's own captions (`<id>.<lang>-orig.json3`), `--uploaded` the ones put up with the
film (`<id>.<lang>.json3`). A talk has a transcript in a language only if YouTube has captions in it:
the uploaded ones first (English: `en`, `en-IN`, `en-US`; Hindi: `hi`), else YouTube's own in the
language the talk is spoken in. Nothing is translated.

* `content/transcripts/<slug>.yaml` is in the language the talk is spoken in. A second language,
  where there is one, is `<slug>.en.yaml` or `<slug>.hi.yaml`.
* Lines of about 15 seconds, ending where a sentence ends (if the captions have full stops; YouTube's
  own do not, and then at a caption's end). `[music]`, `[संगीत]` and a word said four times or more in
  a row are left out.
* `state: raw` is what the machine made. A person reading one through makes it `refined`.
* Where the captions are nonsense the file is there with `state: off` and a `note` saying why.
* **A file that is there is not overwritten.** `--again` makes the raw ones anew (the `off` and the
  `refined` stay). Run it again whenever more captions have come; it lists talks that still have none,
  and talks that now have a better source than their file.

### What is turned off, and how that was found

Two measures, `worth.js`:

1. **English written in Hindi letters.** YouTube sometimes calls an English talk Hindi and writes
   "द एंड इज ऑफ टू दिस". Of the Devanagari words that are common English words or common Hindi
   words, more than half are English (`src/lib/talks/scriptShare.js`); or an English transcript has
   more than two lines that are mostly Devanagari. Hindi talks come out at 0.01–0.37, the English
   written in Hindi letters at 0.50–0.92, with nothing between. The build checks it too, so that a
   transcript like that cannot be shown.
2. **YouTube's own confidence.** For some films it gives each word a confidence. Of 109 films that have
   it the means fall in two groups, with nothing between 0.65 and 0.68; those under 0.66 read as
   nonsense. (11 of them; the rest of the readable ones were kept.)

For a film that has no confidence there is no measure for nonsense Hindi. Tried: how many of its
words no other film's captions have. It flagged two films that read well, so it was left out. So
some Hindi captions without a confidence may be poor and are `raw`: read a few, and turn off by hand.
