# Holdfast

A tower defense game for the browser, Android and Windows, written in plain JavaScript
with no game engine and no framework. Two players on their own devices can hold the
same road together in real-time online co-op.

**[Play in the browser](https://tankkh.netlify.app/game-development?guest=1)**, or download
the Android and Windows apps from the same page.

No sprite sheets or art files: every picture is drawn by the code as the game runs ·
16,000+ path-drawing calls · 3.1 MB of drawing code in 20 parts

## Highlights

- **Lockstep online co-op.** Both devices run the same deterministic battle and only the
  players' orders travel, each stamped with the beat it runs on. Drift is caught by a
  fingerprint every second and repaired from a snapshot.
  [How it works](#online-co-op-how-it-works)
- **Everything drawn in code.** Towers, enemies, heroes, landscapes and story scenes are
  Canvas 2D paths, drawn at run time and cached as pictures. [See it](#drawn-in-code)
- **One page, three platforms.** A shell script joins 120 JavaScript parts into one HTML
  page with no bundler. The same page runs in a browser, in an Android WebView app built
  without Gradle, and in a Windows WebView2 app.

| Frostfang Pass | The King's Road | War Room |
| :---: | :---: | :---: |
| <img src="screenshots/frostfang-pass-battle.webp" width="260" alt="A snowy road beside a frozen lake with a mammoth trapped in ice; a tower has just been destroyed and shows Tower lost"> | <img src="screenshots/world-map.webp" width="260" alt="The world map: the road runs from the desert through snowy mountains to a volcano with a skull, with star counts on each stage"> | <img src="screenshots/war-room.webp" width="260" alt="The War Room screen: tower cards on the left, a small live battle in the middle and the selected tower's stats and abilities on the right"> |
| Towers stand on the road, and enemies break them | World map you can pan and zoom | Try any tower in a small live battle |

## The stories

The campaign is told in painted scenes with captions: an opening, the story of the
hollowed world, and an ending. Every scene is drawn and animated in code like the rest
of the game.

| The opening | The hollowed world |
| :---: | :---: |
| <img src="screenshots/story-kings-road.webp" width="400" alt="The opening story: a green valley under snowy mountains, with the castle, a village and a windmill, and carts and riders on the King's Road. Caption: For a hundred years the King's Road carried grain, salt and song from the castle to the edge of the world."> | <img src="screenshots/story-hollowed-world.webp" width="400" alt="The hollowed world: the towers rebuilt in bone and blood under a red moon, with skulls along the walls and the dead walking the road from the mountain. Caption: The towers still stand, though the masons will not say what they are built of now. Hold the road, Quartermaster. There is nowhere left for it to end."> |

Three side stories add nine stages, each built around an idea of its own:

| The Mountain Knocks | The Salt Road | The Last City |
| :---: | :---: | :---: |
| <img src="screenshots/side-lamp-halls.webp" width="260" alt="The Lamp Halls: a dark cave of purple crystals and glowing mushrooms, where towers stand in pools of light from lit braziers"> | <img src="screenshots/side-wreckers-cove.webp" width="260" alt="Wreckers' Cove: two longships with dragon prows land raiders on a sandy beach while towers fire from the dunes"> | <img src="screenshots/side-kings-keep.webp" width="260" alt="The King's Keep: a city wall with a great gate above streets of houses, market stalls, a catapult and towers"> |
| The Lamp Halls: towers see only what stands in lamplight | Wreckers' Cove: black ships land raiders where they choose | The King's Keep: the outer gate holds until it is broken |

## Drawn in code

<img src="screenshots/drawn-in-code.webp" width="800" alt="Three pairs of pictures on a dark background: a Moonwell tower, a large grey Knocker enemy with a chain, and a knight hero with a shield. In each pair the left picture is only cyan path outlines and the right one is the finished, colored picture.">

The Moonwell tower, the Knocker and a knight hero, each drawn twice by the game's own
drawing code. On the right is each picture as it looks in the game. On the left are the
same calls on a canvas whose fill only traces each path's outline. The drawing lives in
the `*art.js` parts, for example [0469-towerart.js](0469-towerart.js) (towers),
[0490g-sideart.js](0490g-sideart.js) (the side stories' enemies and scenery) and
[0486i-heroart.js](0486i-heroart.js) (heroes).

The only stored pictures in the game are the app and tab icons and eight thumbnails in
Settings > Graphics, which are screenshots of the game itself.

## Online co-op: how it works

Two devices run the same battle. The battle state is never streamed: only the players'
orders and a few control messages travel, and each device computes everything else
itself.

```mermaid
%%{init: {"sequence": {"mirrorActors": false, "messageMargin": 22, "boxMargin": 10, "noteMargin": 6, "actorMargin": 24, "height": 32, "width": 120}}}%%
sequenceDiagram
    participant G as Guest
    participant DB as Firebase RTDB: camps/{code}
    participant H as Host
    G->>DB: push inbox/{uid} {k: 'build', ...}
    DB->>H: onChild(inbox)
    H->>DB: set log/{seq} {at: beat + 15, by, k, ...}
    H->>DB: set beat {t, seq, spd}, every 12 beats
    DB->>G: onChild(log), watch(beat): SIM.cap = t
    Note over G,H: both run the order at beat + 15 (250 ms): same seed + same orders = same battle
    G->>DB: set sync/{uid} {t, h: simHash()}, every 60 beats
    H->>DB: set roll = ROLL.page(), every 600 beats
    H-->>DB: set resync/{uid} if h differs
    DB-->>G: ROLL.restore(roll), then catch up
```

**Deterministic core** ([0500-beats.js](0500-beats.js)). The battle advances in fixed
beats of 1/60 s, whatever the frame rate (Fast runs 90 beats a second). Inside a beat,
all randomness comes from the battle's own seeded generator; effects drawn between beats
use `Math.random` and never touch it. Everything a player does that changes the battle
is an order (`{k, ...}`) applied at a beat, so the same seed and the same orders give the
same battle to the last digit. Pause, speed, the camera and the menus are not orders.

**Lockstep, with the host as the clock** ([0503-camp.js](0503-camp.js)).

- The host runs the battle as if alone and stamps every order, its own and the guest's,
  with the beat it will run on: the host's beat + 15 (250 ms), written to `log/{seq}`.
- The host publishes its beat every 12 beats (5 times a second at normal speed). The
  guest runs the same beats but never past the host's last one. When it is far behind,
  after a reload or a late join, it catches up a second of beats per frame.
- A guest's tap is not run on the guest. It goes to `inbox/{uid}` and comes back through
  the log, so both devices apply it at the same beat.

**Drift detection and repair** ([0501-roll.js](0501-roll.js)). Every second each device
records a fingerprint of the battle, and the guest writes its own to `sync/{uid}`. If it
differs from the host's for that second, the host writes `resync/{uid}` and the guest
loads the roll: a full snapshot of the battle written every 600 beats (10 s). The roll
stores the battle as plain data, every object once, references as `{$r: n}` and shared
tables by key as `{$x: key}`. The same snapshot lets a reloaded app rejoin a running
battle and resumes a battle the app was closed in.

**Presence and hand-over.** Each device keeps `presence/{uid}` through Firebase
`onDisconnect`. If the host leaves, the guest is offered the lead. A host that comes
back to find another host in the camp becomes that host's guest.

**Transport** ([0502-courier.js](0502-courier.js)). A small Courier interface (`get`,
`set`, `update`, `push`, `watch`, `onChild`, `transaction`, `onDisconnect`, `now`) with
two carriers: Firebase Realtime Database (anonymous sign-in, server clock offset, access
rules in `firebase.rules.json`) and localStorage events between tabs of one browser. The
camp code never knows which one it is using.

**Versions, saves, watchers, replays.** A build stamp hashed from the battle code must
match to join. Each seat's save is frozen into the camp at Start and the battle reads
from those copies, so both devices give each player's towers and hero the same
upgrades. Watchers run the battle exactly like a guest but send only pings. A finished
battle is kept as its seed and orders, and replays beat for beat.

**Try it.** Run `bash build.sh` and open `holdfast.html` on two devices, or in two
different browsers on one computer (tabs of one browser share a sign-in). Open Play
together from the map's left drawer, choose Host on one and Join with the six-digit code
on the other. This copy plays online through a shared demo Firebase project on the free
plan, which has daily limits. To use your own project, put its web config in
`0502c-config.js`, enable Anonymous sign-in and publish `firebase.rules.json` to its
Realtime Database. With the config set to `null`, tabs of one browser link through local
storage instead.

## Features

- **Towers that block the road.** Enemies stop to break whatever stands in their way.
  11 tower lines fork at level 3 into two final forms, each with two abilities that
  rank up. Five more road towers are found in ruins on special sites and repaired.
- **Heroes you steer.** Six heroes, moved by drag, tap or WASD, each with three skills
  (Q, E, R) and an auto mode.
- **30 enemy types.** Flyers, siege engines, armored and spell-resistant units, and a
  boss on every road.
- **A full campaign.** Five main roads, three side stories with nine more stages, and a
  second "hollowed" world with its own armies and music.
- **Online co-op.** Two players, two devices, one battle in lockstep (see
  [Online co-op](#online-co-op-how-it-works)).
- **Two languages.** English and Simplified Chinese, switchable in the game.
- **Graphics settings.** From a light CPU-drawn look up to a WebGL pass with light, mist
  and water effects, a frame-rate cap (30, 60 or max) and a built-in benchmark.
- **Three platforms.** The same page runs in a browser, as an Android app and as a
  Windows app.

## How it works

- **One page, many parts.** `build.sh` joins `head.html` and 120 numbered
  JavaScript parts, in the order it lists, into a single `holdfast.html`. There is no
  bundler and no runtime dependency. The game script is kept as a data block and
  started one frame after the launch screen is painted, so the page shows something at
  once even though it is about 13 MB.
- **A deterministic battle.** Fixed 1/60 s beats, a seeded generator and orders applied
  at a given beat (see [Online co-op](#online-co-op-how-it-works)). Autosave, replays
  and co-op are all built on it, and headless Playwright tests use the per-second
  fingerprint to check replays and co-op beat for beat.
- **Drawing.** Canvas 2D on a 1280 x 720 stage scaled to the screen. Detailed pictures
  are drawn once and cached as sprites; an optional WebGL pass adds lighting and
  weather. Shader noise comes from a texture, because arithmetic hash noise rendered as
  visible blocks on some phone GPUs.
- **Sound.** Web Audio. Sound effects play from a recorded pack when one is present and
  fall back to sounds synthesized in code; the music is Opus, looped at sample-exact
  points.
- **Apps.** The Android app is a WebView built without Gradle (aapt2, javac, d8,
  apksigner). The Windows app is a .NET Framework 4.6.2 window with WebView2 that serves
  the page from memory. Both carry the page minified, gzipped and AES-256-CBC encrypted
  with a key made fresh for each build.

## Tech stack

JavaScript, HTML and CSS, Canvas 2D, WebGL, Web Audio, Firebase (Realtime Database,
Anonymous Auth), Node.js and Python for the build, esbuild for the app packages,
Java (Android WebView), C# (.NET Framework, WebView2), Playwright.

## Project structure

```
head.html                 page shell: styles, screens, launch screen
01-core.js ... 05-ui.js   the game, in parts joined in the order build.sh lists:
  01 to 048               core data, world, battle loop, enemies, the hollowed world
  *art.js                 drawing code for towers, enemies, heroes and scenery
  0486*                   heroes
  049-lang.js, *-zh.js    language switch and Chinese text
  0490*                   side stories and map kits
  0496 to 0499            graphics pass, story scenes, world map, benchmark
  0500 to 0503            fixed-step battle, autosave, co-op
  0505*                   tower abilities, War Room, cards, later gameplay additions
  0506, 0507              co-op screens, watching and replays
  05-ui.js                menus and screens (always last)
build.sh                  joins the parts into holdfast.html and syntax-checks it
build-sfx.cjs             sound-effect data part (builds fine without a sound pack)
assets/                   the sound effects (one scrambled pack) and their volume trims
simver.py                 build stamp used to match co-op players
apppack.py, pack.cjs      the apps' copy of the page: minify, gzip, encrypt
build-apk.py, android/    Android app
build-exe.py, pc/         Windows app
build-apps.py             both apps in one go
firebase.rules.json       database access rules for co-op
screenshots/              images for this README
```

## Build and run

Requirements: bash (Git Bash on Windows), Node.js 18 or newer, Python 3.

```bash
bash build.sh          # writes holdfast.html
```

Open `holdfast.html` in Chrome, Edge or Firefox. The sound effects come from
`assets/res0.pak`: free recordings that are CC0 or public domain (Kenney, OpenGameArt,
itch.io, Wikimedia Commons, the US National Park Service), some cut, pitched or mixed
for the game.

Online co-op works out of the box through a shared demo Firebase project; see
[Online co-op](#online-co-op-how-it-works).

Apps (optional):

```bash
HF_KS_PASS=your-password python build-apk.py   # Holdfast.apk; needs the Android SDK and a JDK
python build-exe.py                            # Holdfast.exe; needs the .NET SDK (Windows)
```

The first Android build creates a signing key in `android/` with that password. The
first app build fetches esbuild, and the Windows build fetches the WebView2 SDK from
NuGet.

## Development timeline

```mermaid
gantt
    title Holdfast in 2026
    dateFormat YYYY-MM-DD
    axisFormat %d %b
    todayMarker off
    section Game
    Core game and the hollowed world     :2026-09-30, 2026-10-12
    Depth, new art, Android app          :2026-10-12, 2026-10-19
    Phones and play-testing              :2026-10-19, 2026-10-22
    Bigger battlefields, side stories    :2026-10-21, 2026-11-02
    section Online and apps
    Deterministic battle, online co-op   :2026-10-22, 2026-11-09
    Windows app                          :2026-10-23, 2026-10-27
    section Depth and testing
    Armies, weaknesses, abilities        :2026-10-26, 2026-11-05
    War Room, menus, blood moon          :2026-11-02, 2026-11-11
    Closed testing and balance           :2026-11-09, 2026-11-23
    section Sound and release
    Soundtrack, research and production  :2026-11-16, 2026-12-04
    Sound pack, credits, public copy     :2026-12-01, 2026-12-07
```

| When (2026) | Milestone | What was built |
| --- | --- | --- |
| 30 Sep to 11 Oct | The core game | Towers that stand on the road and get broken, five roads, heroes, spells, story scenes and music, and the hollowed world: a second, dead campaign that opens after the last road |
| 12 to 18 Oct | Depth, new art, Android app | Towers fork into two final forms; English and Chinese; a WebGL pass for light, mist and water; a world map you can pan and zoom; six new enemies and a boss for every road, everything redrawn; deaths by cause; recorded sound effects; a frame counter and benchmark; the Android app |
| 19 to 21 Oct | Phones and play-testing | A frame-rate setting for cooler phones, a launch screen, fewer and longer waves, tougher late waves with elite enemies |
| 21 Oct to 1 Nov | Bigger battlefields, side stories | Roads larger than the screen, each built around its own idea; three side stories with nine stages, their own enemies and opening stories; ruins to repair; heroes you steer, with three skills and three ranks |
| 22 Oct to 8 Nov | Online co-op | The battle rebuilt as a deterministic machine of fixed beats; two players in one camp over Firebase; drift checks and repair from snapshots; rejoining a running battle and handing over the lead; watchers and replays |
| 23 to 26 Oct | Windows app | A WebView2 app, with the page locked inside both apps |
| 26 Oct to 4 Nov | Armies, weaknesses, abilities | Every road its own army; a weakness for every enemy; build sites with a purpose; new final forms and a marksman tower; two abilities per final form, ranked up to III; longer roads with mini-bosses; high ground and blessed or cursed sites; an autoplayer that can win every road, used to check balance |
| 2 to 10 Nov | War Room, menus, blood moon | The War Room, a small live battle for every tower, hero and spell; an almanac of enemies; heroes' skills on auto; the menus and map screen redesigned; the blood moon event; a fourth supply |
| 9 to 22 Nov | Closed testing and balance | Every road played through on phones and PC, in both worlds and at every difficulty; balance passes on waves, towers and bosses; fixes from the play notes |
| 16 Nov to 3 Dec | Soundtrack | Research into the music of the genre, then six tracks made for this game with generative tools: title, map and battle, each for the living world and the hollowed world; cut into seamless loops on the beat and packed as Opus |
| 1 to 6 Dec | Sound pack, credits, release | Sound effects packed into one file, all free to use; credits; this public copy |

This repository is a curated public snapshot of a private project, published to be
read. Internal notes, developer tools, tests and asset tools are left out, and the code
comments were tidied for reading.

## License

All rights reserved. The source is published to be read; see [LICENSE](LICENSE).

Author: TanKKH (https://tankkh.netlify.app/?guest=1)
