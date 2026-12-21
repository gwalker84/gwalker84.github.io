# Walker Labs design system

**Explore. Experiment. Discover.**

Everything new on Walker Labs uses one look, so students always know where they are.

## Files

| File | What it does |
| --- | --- |
| `shared/wl.css` | Colors, fonts, spacing, cards, buttons, status pills, progress bars. |
| `shared/wl-shell.js` | Theme (Auto, Light, Dark), the top menu on hub pages, the Menu drawer, and site search. |
| `shared/home-button.js` | Already on almost every page. Adds the Home button (and Menu) and loads `wl-shell.js`. |
| `shared/wl-icons.js` | Line icons (`WLIcon('flask-conical', 20)`), from Lucide (ISC license). |
| `shared/wl-logo.svg` | The Walker Labs logo. |
| `shared/search-index.js` | The search list. Rebuild it after adding pages: `node tools/build-search-index.mjs` |

## Colors

- Blue `#2f6fde` is the main color: buttons, links, the active menu item.
- Purple `#6b4bd6`, teal `#0b8a8f` and orange `#e8701a` are accents (Math, Social Studies and ELA).
- Gold `#f2b632` is for rewards and the keyboard focus ring.
- Green means done or correct. Red means late or wrong. A status always has words too, never color alone.
- Backgrounds are soft gray in light mode and deep navy in dark mode. Use the `--wl-*` variables, never fixed colors, so dark mode works.

## Type

- Body: Lexend (easy to read). Headings: Fredoka.
- Body text 16px or larger. Buttons at least 44px tall on phones.

## Building blocks

- `.wl-card` rounded card with a soft shadow.
- `.wl-tile` clickable tile (set `--c` for its top stripe color).
- `.wl-btn` button (`.sec`, `.ghost`, `.gold`, `.sm`).
- `.wl-pill` status label (`.blue`, `.purple`, `.teal`, `.orange`, `.green`, `.red`).
- `.wl-bar` progress bar: `<div class="wl-bar" style="--p:60%"><i></i></div>`.

## Menu and pages

- Hub pages (dashboard, subjects, Games, Worksheets, Search) get the top menu.
- Labs, games and worksheets keep their own full-screen layout and get a small Home + Menu button in the bottom-left corner.
- Teacher pages get the teacher top bar instead of the student menu. Add these four lines before `</head>` on any new teacher page:
  `<link rel="stylesheet" href="/shared/wl.css?v=1">`, `<link rel="stylesheet" href="/shared/wl-teacher.css?v=1">`,
  `<script src="/shared/wl-icons.js?v=1" defer></script>`, `<script src="/shared/wl-teacher.js?v=1" defer></script>`.
  The bar (Walker Labs logo, Find a tool search, theme, sign-in name, and tabs for the everyday tools) goes inside `header.hd`, so projector and print views hide it with the header. The floating Teacher Home button is left off those pages.
- `wl-teacher.css` restyles the old `tests.css` teacher pages (header, cards, buttons, fields, tabs) without changing any page's tools.
- After adding or renaming a Teacher Home tile, run `node tools/build-teacher-tools.mjs` so the top bar's Find a tool search knows it.
- A page can turn the top menu off with `window.WL_NO_TOPNAV = true`.
- When you add a student game, lab or feature, add it to the top of `shared/whats-new.js` so it shows on the student What's new page (`/labs/new/`) and in the home page count. Teacher-only tools go in the teacher NEW list instead.

## Rules

- Reward learning, not speed.
- Respect "reduce motion": animations are short and turn off when the device asks.
- Every control works with the keyboard and has a label a screen reader can read.
