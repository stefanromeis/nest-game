# Nest game — design

Date: 2026-12-27 · Linear: ONE-88 "Bird game"

## Intent

A cute 2D browser game for children where you play a bird and build its nest.
It is a learning game: kids find out that different birds build different
nests, in different places, from different materials. It should be as cute as
possible and never frustrating. Fun comes from flying around, collecting, and
watching the nest grow, not from beating a challenge.

Audience (confirmed): children of about 6–9. They read a little,
so on-screen text is very short and always next to a picture. Played on a
tablet or laptop.

## Goals

- One full round, start to finish: choose a bird → fly out and gather materials
  → build that bird's nest in three layers → the egg hatches and a fact card
  appears.
- Three birds, each with its own region, nest site, nest shape, and materials.
- Flying that feels good: tap to flap higher, hold to glide.
- Rich, cute sound effects for everything the player does.
- German and English text from day one, switchable in the game.
- Runs in any modern browser on a tablet or laptop, from a shareable link.

## Non-goals (first version)

- No voice or narration.
- No saving progress, accounts, or scores kept between visits.
- No more than three birds, one scene per bird.
- No flight over real-world maps (that is the separate idea ONE-87).
- No 3D.
- No in-app purchases, ads, or tracking.

## Anti-goals (would make it a failure even if it works)

- The child can fail, crash, die, or lose progress.
- Wrong choices are punished. A wrong material gets a friendly, funny reaction
  and an explanation, never a penalty.
- Time pressure.
- Anything scary, sharp, or harsh in looks or sound.
- Long text the child must read to play.
- Bird facts that are wrong.

## Constraints

- Browser only, works with touch and mouse. Tablets in landscape are the main
  target; portrait shows a "please turn your device" picture.
- Browsers start audio only after the first touch. The title screen's first tap
  unlocks sound.
- Every sound, image, and bird recording must have a licence that allows use in
  this game (prefer CC0; CC BY is fine with credit). For the real bird songs,
  CC BY-NC and CC BY-NC-SA recordings are also allowed, because the game stays
  free with no ads; if it is ever sold, those songs must be replaced. Credits
  are listed on an "about" screen.
- Bird facts must be checked against a reliable source before they ship.

## Approaches considered

| Approach | Good | Trade-off |
|---|---|---|
| **Phaser 3 + TypeScript + Vite (chosen)** | Built-in gravity physics, tweens for cute motion, audio manager (many sounds, loops, mute, mobile unlock), drag input, scenes, screen scaling | More to learn; ~1 MB download |
| Kaplay | Very quick to start, playful API | Smaller ecosystem; dragging, layered audio, and scaling need more hand-work |
| No engine (plain canvas) | Tiny, full control | Hand-build physics, input, animation, audio; slow to get to "cute" |

Unity and Godot web exports were ruled out: heavy and slow to load on tablets.

**Chosen: Phaser 3 + TypeScript + Vite**, because flapping, gliding, sound, and
dragging are the core of the game and Phaser does all four well.

## The game

### Screens and flow

1. **Title** — game name, a big play button (first tap also unlocks audio),
   language flag (DE/EN), mute button.
2. **Choose your bird** — three cards: robin, weaver, swallow. Each card shows
   the bird, its region, and a small picture of its nest. Tapping a card plays
   that bird's chirp. A start button begins the round.
3. **Gather** — a side-view scene of the bird's region. The bird flies around
   collecting materials and brings them to the nest site.
4. **Build** — a close-up of the nest site. The player drags the carried
   materials onto the nest, and they settle into the current layer.
   The player switches between Gather and Build until all three layers are done.
5. **Hatch and fact card** — the egg wobbles, cracks, and a chick appears. A
   card shows the bird's name and one or two short facts, a "listen" button
   that plays the bird's real song, and buttons to play again or choose another
   bird.

The language flag and mute button are always on screen.

### Flying (Gather)

- **Tap** gives an upward flap (a short burst of upward speed).
- **Holding** after a flap opens the wings: the bird glides slowly down and
  drifts forward.
- **No input:** the bird falls gently and lands softly on the ground. It can
  walk or hop there and take off again with a tap.
- The bird can't crash. Scene edges, the ground, and obstacles (tree trunks,
  fences) stop it or gently bounce it off.
- The bird turns to face the way it is moving. Left/right steering: the bird
  flies toward the side of the screen the player taps or holds on (tapping the
  right half flaps up and to the right). *Builder may tune this after
  playtesting; the rule is "one finger is enough".*
- The scene is about two screens wide and the camera follows the bird.

### Gathering

- Materials lie on the ground, sit on branches, or float gently (feathers).
- Flying into a correct material picks it up with a pop and a sparkle. The bird
  carries up to **2** items, shown as slots at the top.
- Flying into a wrong material doesn't pick it up. The item does a funny
  bounce, plays a "boing", and a speech bubble explains, e.g. "Too bumpy for a
  nest!" / "Zu holprig fürs Nest!"
- Only materials for the **current layer** count as correct. Materials for
  later layers are greyed out with a lock badge until their layer is reached.
  This keeps the order clear without text.
- Flying into the nest site (it glows) switches to the Build screen.
- Materials respawn, so the player never runs out.

### Building

- The nest is drawn in three layers. The current layer has a dashed outline:
  "drop here".
- The player drags each carried item onto the nest. It wiggles into place with
  a rustle. Each item fills part of the layer (about 4 items per layer;
  builder may tune).
- When a layer is full: a chime, a little sparkle burst, and the next layer
  unlocks.
- A "fly out again" button returns to Gather.
- When the third layer is full, go to Hatch.

### The birds

Facts below are design input and must be checked before release.

| | Robin (Rotkehlchen) | Weaver (Webervogel) | Swallow (Rauchschwalbe) |
|---|---|---|---|
| Region | Garden, Europe | Savanna, Africa | Farm and barn, Europe |
| Nest site | Fork in a hedge or garden tree | Hanging from the tip of a thin branch, over water or open ground | On a beam under the barn roof |
| Nest shape | Open cup | Woven ball hanging down, entrance tube at the bottom | Half-cup of mud stuck to the wall |
| Layer 1 | Dead leaves and twigs (base) | Fresh green grass strips: knot on the twig, then a ring | Mud pellets stuck to the wall |
| Layer 2 | Moss and grass (walls) | Palm leaf strips: round chamber and entrance tube | Straw and grass stems, mixed into the mud to make the cup strong |
| Layer 3 | Hair and fine roots (soft lining) | Soft grass seed heads and feathers (lining) | Feathers (soft lining) |
| Wrong items | Pine cone, plastic bag, stone | Stone, thorny twig, plastic bag | Big leaves, pine cone, plastic bag |
| Background sound | Garden birds, light wind | Crickets, distant savanna birds | Barn swallows, hens, distant cow |

The plastic bag is wrong for every bird, with a gentle message about litter.

Every layer has its own material, so the "locked until its layer" rule always
works and Gather looks different as the nest grows. *(Builder's call, from the
review: the weaver's woven look comes from how the nest is drawn as it grows,
not from a separate weaving mini-game. A weaving interaction is a possible
later addition.)*

### Look

- Round, chubby birds with big eyes and small beaks. Soft pastel colours, a
  different colour mood per region (green garden, warm yellow savanna, rusty
  red barn).
- Constant small motion: idle bobbing, blinking, squash and stretch on landing
  and flapping, wiggles when items settle, sparkles and little hearts on
  success.
- Rounded, chunky buttons, big enough for small fingers (at least 64 px).
- First version: birds, nests, and items drawn as simple shapes (SVG or Phaser
  graphics) so the game is playable right away. They can be swapped for nicer
  art later without code changes beyond the asset files.

### Sound

No voice. Sound effects:

| Moment | Sound |
|---|---|
| Choosing a bird, picking up, finishing | That bird's own short chirp |
| Tap to flap | Soft wing flutter |
| Gliding | Light whoosh |
| Landing | Soft patter |
| Correct material | Happy pop |
| Wrong material | Funny boing |
| Item settles in the nest | Rustle or mud squish (fits the material) |
| Layer complete | Bright chime |
| Egg | Wobble, crack, chick peep, short happy tune |
| Buttons | Soft click |
| Background | Quiet loop per region |

Real bird songs (one per bird) play from the "listen" button on the fact card.
Sources: free libraries with CC0/CC BY licences; for real songs, recordings
whose licence allows this use, with credit on the about screen.

*(Builder's call)* The first playable version may use placeholder sounds
generated in code (Web Audio), so the game can be played before the real files
are chosen. Real files replace them through the same sound keys.

### Text and languages

- All text lives in two word lists (`de`, `en`) keyed by id. No text is
  hard-coded in scenes.
- The game starts in the browser's language if it is German or English,
  otherwise English. The flag button switches at any time and the choice is
  remembered in the browser.
- Text is 2–6 words, except the fact card (1–2 short sentences).

## How it gets built (decided)

- **Phaser 3, TypeScript, Vite.** One Phaser scene per screen: Title, Choose,
  Gather, Build, Hatch, plus a Boot/Preload scene.
- **Bird data in one place:** each bird is a data entry (region, scene art,
  nest site, layers with their materials, wrong items, sounds, facts in both
  languages). Adding a bird later means adding an entry and its assets.
- **Game rules separate from Phaser** (pure TypeScript): which item is correct
  for which bird and layer, carrying limit, layer progress, round complete.
  These rules get automatic tests (Vitest).
- **Hosting:** public GitHub repo `stefanromeis/nest-game`, deployed to GitHub
  Pages on every push to `main`.
- **Repo:** local git repo in `nest-game` (branch `main`), pushed to the
  owner's GitHub account `stefanromeis`.
- **Progress tracking:** Linear ONE-88 (team One-and-ai), with sub-issues for
  the pieces of work, created from the plan.

## Left to the builder

- Exact physics numbers (gravity, flap strength, glide speed) — tune by feel.
- Scene layout and how materials are placed in each region.
- Items per layer, respawn timing, camera details.
- Folder structure, asset format, build and lint setup.
- Choice of specific sound and recording files within the licence rule.
- Exact wording of messages and facts, within the length limits, checked for
  accuracy.

## Open questions

None.
