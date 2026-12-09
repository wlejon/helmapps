# Image Viewer

Opens an image and lets you look at it: fitted to the window, zoomed around
the pointer, panned, stepped through the other images in its folder,
rotated and flipped (the view only; the file is never changed), with its
details beside it. A thumbnail strip runs along the bottom, and opening a
folder (or pressing Escape on an image) shows the folder as a grid of
previews. Rename and Move to Trash (with Undo) are the only things it does
to a file.

PNG, JPEG, GIF, BMP, ICO, WebP, TIFF, SVG and AVIF open; an animated GIF or
WebP plays (an animated AVIF shows its first frame). HEIC opens where the
system can decode it (Windows with the HEVC Video Extensions, macOS); where
it cannot (`bro.image.decodeSupport`), a HEIC is still listed with a
placeholder tile, and opening it says why. The details panel shows the camera's EXIF (camera, lens,
exposure, date taken, location), and Mod+C copies the picture itself.

```bash
helm images photo.jpg                       # an image, with its folder to step through
helm images ~/Pictures                      # a folder, as a grid
scripts/run_tests.sh images                 # from helmapps/: every test, headless
IV_PERF_DIR=~/Pictures VERBOSE=1 scripts/run_tests.sh images perf   # also time a real folder
```

How it stays responsive (`../docs/performance.md`):

- The window is built before anything touches the disk; the file from the
  command line opens on the next tick.
- Decoding runs on a decoder thread (`js/decode-worker.js`). A picture
  arrives as a transferred ImageBitmap (a handle: bro moves the pixels and
  uploads them to the GPU ahead of the draw) no bigger than the screen, so
  the neighbours kept for Next and Previous stay small. Zoomed in past
  that, the whole picture comes at full resolution the same way.
- An animated GIF or WebP is an `<img>`, which bro plays (and pauses while
  it is not on screen).
- The images either side of the one on screen are decoded while you look,
  so Next and Previous show at once.
- Previews come from `bro.thumb` on its own threads, only for the cells on
  screen, six at a time; without `bro.thumb` the decoder thread makes them.

| Keys | |
|---|---|
| Right, Page Down, Space | Next image (wraps) |
| Left, Page Up, Backspace | Previous image (wraps) |
| Home / End | First / last image |
| Mod+= / Mod+- | Zoom in / out (the wheel zooms around the pointer) |
| Mod+0 / Mod+1 | Fit / 100% |
| R / Shift+R | Rotate right / left (view only) |
| H / V | Flip horizontally / vertically (view only) |
| Escape | Leave full screen; else show the folder grid |
| Enter, double-click | Open the image selected in the grid |
| F11 | Full screen |
| F5 | Slideshow (any key stops it; interval in the `slideshowSeconds` setting) |
| Mod+I | Details panel |
| Mod+T | Thumbnail strip |
| F2 | Rename |
| Delete | Move to Trash (Undo in the toast) |
| Mod+C | Copy the picture (as a PNG) |
| Mod+Shift+C | Copy the path |
| Mod+Shift+O | Show in Files |
| Mod+D | Dates (the calendar) |
| Mod+O / Mod+Alt+O | Open an image / open a folder |
| Mod+W | Close the window |

Drag the picture to pan it when it is larger than the window; double-click
switches between Fit and 100%. The background (dark, grey, or a
checkerboard behind transparent pixels) is in the More menu.

Everything works with the mouse alone. On an image, a bar at the bottom
centre of the picture holds the folder grid button, big Previous and Next
arrows side by side with the position ("12 of 958") between them, and
Leave Full Screen while full screen; it fades while the pointer is away and
comes back when it moves (hidden during a slideshow). The grid's scrollbar
is 18 px wide (CSS `scrollbar-width`), the strip's and the details' 12 px,
so they are easy to find and drag on a 4K screen.

**Dates** (the toolbar's calendar button, Mod+D) narrows the folder to a
day or a month: a calendar of the month, each day with photos showing how
many, arrows that jump to the previous or next month with photos, the
month's title to take the whole month, and *All dates* to clear it. A
photo's day is its EXIF date taken, else its modification time. The choice
shows on the button and in the status bar, and Next and Previous stay
within it; picking a day while looking at an image opens the grid.

## Find Animals

Opening a folder is the import: its photos are analysed in the background
with `bro.vision.wildlife` (OWLv2 finds every animal, BioCLIP 2 names each
one from the Upper-Midwest species lists: birds, yard mammals, reptiles
and amphibians, insects and spiders, and pets; and the sharpness of the
subject and the frame is measured), and photos shot less than 1.0 s apart
are grouped into bursts (`groupBursts`).

- **Every animal, only sure names.** The names are
  `bro.vision.wildlife.labels()`: every animal of a photo (up to eight a
  photo are classified; the rest are counted), each named at the narrowest
  rank it is sure of at 85% or more: its species, else its genus, family,
  order or class ("Darners (Aeshnidae)"). A photo with an animal that no
  name covers is *Uncertain* (see Your answers).
- **Animals** (the toolbar's filter button) lists, alphabetically with
  photo counts (a photo counts once per name), every name you gave and
  every name the identifier is very sure of (95% or more, the
  `animalsListScore` setting), *All photos* first, then *Uncertain* with
  its count (it also holds a photo whose names are all under 95%), and
  *Show Photos Without Animals*. The choice filters the grid, the strip,
  Next / Previous and the slideshow: a photo shows when any of its listed
  names is the one chosen. The tiles and the details still show every
  name at 85% or more.
- Each grid tile carries a quiet tag: its top name and how sure, "+N" when
  it has more (all of them in the tag's tooltip), and on a burst's first
  frame how many frames it has.
- The details panel (Mod+I) lists first, above the file and camera (so
  they are hovered without scrolling), the burst's animals (score, rank and
  scientific name, in how many frames, how many in this photo), how long
  it took and its sharpest frame, then this photo's own animals, each
  animal not identified with its guesses muted under it, "+3 more birds"
  for boxes not classified, what the detector found, and sharpness.
- **On request, one animal at a time.** With the photo on screen, holding
  the pointer on an animal in the details darkens everything else in the
  photo: a soft-edged box at once, then the animal's own outline once
  SAM 2.1 has segmented it (when `sam2.1-hiera-*` is in `bro.models`; on a
  worker of its own, kept per photo and box for the session; the proposal
  with the best predicted IoU inside the box, its edge as soft as SAM is
  unsure, stray bits dropped; ~0.6 s for the first, model load included,
  then ~0.1–0.3 s a box on halo). It follows
  zoom and pan and goes when the pointer leaves. A click on the animal
  opens its picker on the photo; a double-click zooms the view to it
  (`viewer.frame()`).
- **Bursts stay whole.** Every frame of a burst is a photo of its own in
  the grid and carries all the burst's names: an egret in two frames and
  mallards in the third are on all three, so a frame the bird has just
  left still shows under it. Nothing is collapsed or hidden for being a
  weaker frame.
- **Photos without animals** (neither the photo nor its burst has a
  species) are hidden once analysed, until *Show Photos Without Animals*
  is on; they are never touched otherwise, and one opened directly still
  shows. Photos not analysed yet always show.
- **The filter never takes away what you are working with.** The photo on
  screen and the frames selected in the strip stay until you move on or
  change the selection, and while Select Subject or Stabilize is open
  nothing leaves the strip at all (the Animals menu waits too): answers
  that land then apply when you leave. A burst the detector misses can
  still be stabilized.
- Progress shows in the status bar ("Finding animals · 120 of 958") with
  Pause / Resume. Files that come, go or change in the open folder (the
  folder watch) are analysed as they appear.
- Answers are kept per photo in the app's cache dir
  (`<cache>/wildlife/folders/*.jsonl`), keyed by path, size, mtime and a
  hash of the settings and models (ai/birds' records, cut down), so a
  folder opens with its answers at once and only new or changed photos
  are analysed again.
- Select Subject (S) selects the photo's Find Animals burst in the strip
  when it has one, so Stabilize's frames are the bursts the grid shows.

### Your answers

The identifier is a first pass; whoever took the photos is the answer
sheet. Her answer replaces the identifier's for that photo everywhere: the
Animals menu and its counts, the search, the details, the tile tags and the
status bar. It is marked quietly as hers (a person mark on the tile,
"yours" in the details) and is never overwritten by analysing again or by
a changed model, list or setting.

| Key | |
|---|---|
| N, or a click on a name | Correct the name: a field with suggestions from every species list (common and scientific names) and the groups ("Darners (Aeshnidae)"); prefixes, words in any order and one typo match. Free text is kept as typed. "4 Mallard" is four of them. Enter saves, Escape cancels, Tab completes. |
| F2 | The same on the focused animal row |
| Y, or a row's check | The shown names are correct (*Correct* in the details) |
| A | Add an animal |
| X, or a row's cross | Remove this one (her answer keeps the rest) |
| Shift+N | No animal in this photo |
| U | Next to check: the next photo with an animal and no answer of hers (never one with a spider) |
| Mod+F | Search by file name or any name |

*Revert to identifier* (in the details) drops her answer. Every change is a
toast with Undo. In a burst the details offer *This photo* or *Whole burst*;
Enter takes the one chosen, Shift+Enter (Shift+Y for a confirm) the other,
and her last choice is remembered (`answerScope`). Whole burst is the same
animal in the other frames, not every animal: a corrected name changes where
that name is, an animal named on the photo names the box overlapping it most
in each frame (IoU 0.3 or more; a frame where it is not is left alone), a
confirm confirms each frame's own names.

**On the photo.** Outlines are off by default — nothing lies over the photo
unless an animal is hovered in the details, its picker is open, or `O` (or the
toolbar outline button) turns outlines on (remembered in `showOutlines`). When
shown, every animal the identifier classified gets a quiet outline over the
photo (following zoom and pan): hers in the accent colour, a sure name grey, an
uncertain one amber, its name on hover. A click opens a picker: chips with the identifier's sure name and its top guesses
for that crop, and "Looks like your Eastern Bluebird from May 1" when the
crop's image embedding is near (cosine 0.92 or more: above every pair of
different species in a local sample, where same-species pairs have a
median of 0.97) one she has named, in this folder or any other
(`analyze(img, { embeddings: true })` and `bro.vision.wildlife.nearest`;
her named crops are kept in `<bro.app.dataDir>/wildlife/examples.json` and
the float32 rows it names, made again from her answers as each photo's crops
are known, so a revert, Remove or Undo follows; at most 8 of a name, the
latest);
then a field over every name, as in the details; then *Remove* (no name
here) and *Not an animal* (the box is none; its outline goes, kept in her
answer as `notAnimal`). The embeddings are kept beside the records in the
cache dir (`<cache>/wildlife/folders/*.emb`, binary, per photo and record
key).

**Uncertain** (the Animals menu) holds every photo with an animal no name
covers: a crop under the threshold, or an animal and no name; each tile
there shows its best guess as a suggestion ("Green Frog?"). Her answer takes
a photo out of it. The details and a tag's tooltip say at a glance what the
detector found ("Found 1 bird, 1 frog").

Her answers are in `<bro.app.dataDir>/wildlife/answers.json` (not the cache
dir): `{ format: 'helm.images.answers', version: 1, answers: [record] }`,
written as a temporary file and a rename. A record is

    { key, name, answer: { animals: [{ name, scientific?, rank?, count? }], none?: true },
      confirmed?: true, by: 'user', at, scope: 'photo' | 'burst' }

keyed by the file, not its path: `<size>:<SHA-256 of the first and last 64
KiB>` (first 32 hex digits), so a folder moved or copied keeps its answers.
The path to key index is in the cache dir (`wildlife/file-keys.json`); a
file is hashed again only when its size or mtime changed. A file that
cannot be read is kept beside it (`answers.json.unreadable-<time>`), never
written over.

Spiders show in the grid as any other animal but are never highlighted,
and Next to check skips them (Araneae, or Arachnida generally).

The models come from `bro.models` (`owlv2`, `bioclip-2`, and the `species`
folder holding `upper-midwest.json`, `upper-midwest-herps/`,
`upper-midwest-arthropods/` and `pets/`). Where one is missing, the status
bar offers to download them (about 2.2 GB; a species folder from before a
list is offered just the list folders it lacks, e.g.
`species/upper-midwest-herps`, 83 KB) with `bro.models.fetch`, one folder
after another: a progress bar and Cancel while it runs, a
reason and Retry when it fails, a toast when they are installed, and then
the folder is analysed. Settings: `findAnimals` (on; also *Find Animals* in
the More menu), `showNoAnimals`, `animalsModel` (`bioclip-2` or `bioclip`),
`animalsSpeciesList` ('' for `bro.vision.wildlife`'s default lists, or one
file in the species folder, e.g. the openly licensed
`upper-midwest-gbif/species.json`). The feature is hidden when a supported GPU
or `bro.vision.wildlife` / `bro.lm.loadClip` is unavailable on the current device.

The work is off the page thread: a store worker reads the cache and stats
the photos (`js/wildlife/store-worker.js`), two decode workers decode at
3000 px, measure sharpness and size the detection image to 1280 px
(`decode-worker.js`), and one model worker runs the models, loaded once
and freed after two idle minutes (`analyze-worker.js`). The page relays
images between them and regroups the bursts at most four times a second.

## Stabilize a burst

A burst of photos of a moving subject (a bird bathing, shot at 10 frames a
second) becomes a short animation with the subject, or the scene, held
still:

1. **Select Subject** (S, the sparkles button) and click the subject; more
   clicks add to it, Alt+click removes an area. The mask shows over the
   photo. The strip selects the photo's own burst (photos whose EXIF times
   are close together); Shift+click in the strip extends the range from the
   photo, Ctrl+click adds or leaves out one frame.
2. **Stabilize Burst** (B) opens the frames. The subject is tracked frame to
   frame on a crop that follows it; across a gap between bursts it jumps.
   The timeline along the bottom shows the frames that play, each a cell as
   wide as it holds with its picture inside; a frame the tracker is unsure
   of is flagged *Check*, one where it lost the subject *Click subject*, and
   the panel's frame section says what to do. Go to such a frame and click
   the subject (C turns that on for any frame); tracking carries on from
   there. Delete (or Backspace) removes the selected frames from the
   timeline and the animation; Mod+Z brings them back, and the quiet
   *n removed* button above the timeline restores them later.
3. **Lock** (L): *Subject* holds the subject's position and size (its own
   alignment, pulled onto the mask and smoothed); *Scene* holds the
   surroundings (aligned with the subject left out) so the subject moves
   naturally through a steady scene. The last lock used is remembered.
4. **Crop**: drag the frame to move it, a corner to size it, in the shape
   chosen (Free, 1:1, 4:5, 3:2, 16:9). It stays inside what every frame in
   the animation covers; what not every frame covers is shaded.
5. **Timing** is per frame. A frame holds until the next one was taken (the
   EXIF times, to the hundredth of a second); a step longer than 0.4 s, or
   than 3x the typical step, is a gap between bursts, trimmed to 0.1 s and
   shown in the timeline as a break. Drag a cell's right edge (or a gap's
   break) to set its hold: the time shows while dragging, snapping to
   0.01 s under 0.2 s, 0.05 s under 1 s, then 0.1 s, and to the time as
   shot; with several frames selected (Shift+click a range, Ctrl+click one
   more) they all take it. A double click on the edge puts back the time as
   shot. Speed (beside the timeline) scales every frame. Ctrl+wheel or the
   zoom buttons zoom the timeline; only the cells on screen exist. Space
   plays and pauses (the playhead runs along the timeline), Left / Right
   step, a click on a cell goes to it.
6. **Export** (Mod+E) a GIF (each frame its own delay) or a WebM (30 fps,
   frames repeated to keep the timing), at the size chosen (long side), to a
   file named for the first and last photo beside them. Frames are rendered
   from the full-resolution photos (the crop plus a margin, area-resized,
   then warped bicubic) and encoded on a worker.

The subject model comes from `bro.models`: SAM 2.1 (`sam2.1-hiera-*`) when
`bro.vision.loadSam2` is available, else SAM (`sam-vit-base`). Put the
weights folder in one of `bro.models.dirs` (the `BRO_MODELS` path list, the
`models.dirs` setting, or the per-user models folder). Without one, Select
Subject (S, or B) offers to download SAM 2.1 (309 MB) with
`bro.models.fetch`: a click starts it, a progress bar shows in the subject
bar (Cancel stops it, and the next try resumes), and once it is installed
the tool carries on; a failure (offline, the server) says why and offers a
retry. Nothing is remembered beyond the installed folder, which
`bro.models.find` answers from then on. Tracking, decoding and alignment run on a
worker (`js/burst/track-worker.js`), previews and export on another
(`js/burst/media-worker.js`); the page only draws.

| Keys | Stabilize |
|---|---|
| S | Select Subject (on a photo) |
| B | Stabilize Burst |
| Space / Left / Right | Play or pause / previous / next frame |
| C | Correct the frame's subject (click it) |
| Delete / Backspace | Remove the selected frames |
| Mod+Z / Mod+Shift+Z | Undo / redo a removal or a hold |
| L | Hold the scene still / the subject |
| Mod+E | Export |
| Escape | Back to the photo |

## Files

| File | |
|---|---|
| `js/main.js` | The window, commands, opening and stepping, file action wiring |
| `js/chrome.js` | The toolbar's buttons, the zoom / More / picture menus, Open and drops |
| `js/navbar.js` | The bar over an image: grid, Previous / Next, position, Leave Full Screen |
| `js/dates.js` | Dates: each photo's day, the filter, the calendar popover |
| `js/wildlife/feature.js` | Find Animals: its commands, the Animals menu and filter, the status bar, the tile tags |
| `js/wildlife/analysis.js` | One folder's analysis: cache, queue, the workers, bursts (`groupBursts`) |
| `js/wildlife/models.js` | Which models, where (`bro.models`), and downloading the missing ones |
| `js/wildlife/records.js` / `labels.js` | The record, its cache file and settings hash; the tile tags and the details sections |
| `js/wildlife/answers.js` / `answers-worker.js` | Her answers: the store in the data dir, file keys, writing it durably |
| `js/wildlife/examples.js` | Her named crop examples across folders (`examples.json` + float32 embeddings) for "looks like" matches |
| `js/wildlife/editor.js` / `mine.js` | Correcting names in the details (the commands, the field, burst scope); her answer as labels, name text, spiders |
| `js/wildlife/outlines.js` / `crops.js` | The animals' outlines on the photo and their picker; crops, Uncertain, box overlap, counts |
| `js/wildlife/isolate.js` / `isolate-worker.js` | An animal isolated on hover (soft box, then SAM 2.1's mask), opened in the picker on click, and zoomed to on double-click |
| `js/wildlife/store-worker.js` / `decode-worker.js` / `analyze-worker.js` | The cache, decoding and sharpness, the models |
| `js/wildlife/stub.js` | TEST ONLY: a colour key standing in for the models (`app.wildlife.useStub`) |
| `js/viewer.js` | The view: fit, zoom, pan, rotate, flip; draws into a canvas (or lays out an SVG or animation) |
| `js/decoder.js` | Pictures from the decoder thread, the neighbours' prefetch, full resolution, PNG for copying |
| `js/decode-worker.js` | The decoder thread: bro.image decode (EXIF upright), EXIF, previews, PNG |
| `js/folder.js` | The folder's images in name order, refreshed by `bro.vfs.watch` |
| `js/thumbs.js` | Previews for the grid and the strip (`bro.thumb`, else the decoder thread) |
| `js/gallery.js` | Preview cells, and the strip: a one-row horizontal `VirtualList` |
| `js/details.js` | The details panel |
| `js/actions.js` | Rename, Move to Trash, Copy Image, Copy Path, Open With, Show in Files |
| `js/presentation.js` | Full screen and the slideshow |
| `js/formats.js` | Which formats open and how, name order |
| `js/burst/burst.js` | Stabilize a burst: the feature's commands, the subject tool and the strip's burst selection |
| `js/burst/subject-tool.js` | Select Subject: clicks on the photo, the mask over it |
| `js/burst/session.js` | The burst: frames, EXIF times, seeds, tracking out from the reference |
| `js/burst/track-worker.js` | The tracking thread: crops at the model's size, subject and scene alignment, the model |
| `js/burst/model.js` | The subject model behind one interface: SAM 2.1, SAM, or a colour key (tests) |
| `js/burst/frames.js` | Decoding, crops, mask resampling and measuring (worker side) |
| `js/burst/stabilize.js` | Transforms for the subject and scene locks, the common area, the crop |
| `js/burst/timing.js` | EXIF times, bursts and gaps, the schedule, GIF delays and WebM repeats |
| `js/burst/view.js` / `stage.js` | The stabilize view: the held-still frame, the crop, playback, corrections; drawing the stage |
| `js/burst/timeline.js` | Its timeline: cells as wide as they hold, the playhead, hold dragging, zoom |
| `js/burst/edits.js` | Removed frames and per-frame holds, with undo and redo |
| `js/burst/panel.js` / `inspector.js` | Its side panel, and what it says about the selected frames |
| `js/burst/exporter.js` / `media-worker.js` | Export: the save dialog; rendering and encoding on a worker |
| `js/burst/affine.js` / `draw.js` / `rpc.js` | 2x3 matrices and polygons, mask drawing, worker calls |
| `css/app.css` / `css/burst.css` | Viewer, gallery, details, wildlife overlays, and burst-stabilize styles; all else is the kit |
| `tests/` | Headless acceptance tests and `test_perf.js`; `tests/burst.js` makes synthetic bursts, `tests/wildlife.js` synthetic animal photos |

`test_animals.js`, `test_animals_multi.js` (several animals a photo and a
burst, names above species, "+N more", isolating and zooming to an animal
with a SAM stand-in) and `test_animals_download.js` drive Find Animals with
the test stub, as do `test_animals_answers.js` (correcting: names, counts,
add, remove, no animal, confirm, revert, burst scope, a restart through
`answers_restart.js`) and `test_animals_answers_more.js` (groups mixing
guesses and her answers, counts, search, tiles, Next to check and spiders,
analysing again, a copied folder) and `test_animals_label.js` (Uncertain,
the outlines following the zoom, the picker's chips, burst carry-over by
overlap and this photo only, "looks like" after she names one, Remove, Not
an animal; `IV_SHOTS=<dir>` saves pictures of it) and
`test_animals_examples.js` ("looks like" across two folders, kept in step
with a revert, Undo and Remove, the cap, one toast for her answers);
`test_animals_models.js` runs the real models and skips without
them (`BRO_MODELS=<folder with owlv2, bioclip-2, species> scripts/run_tests.sh
images animals`). `IV_PERF_DIR=<photos> IV_PERF_ANIMALS=1` makes `test_perf`
also time Find Animals over a real folder. `test_dates_nav.js` clicks
through the bar over an image (the keys still step too) and the Dates
calendar: a day, a month, its arrows, Escape and *All dates*.
