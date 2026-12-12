# Changelog

All notable changes to this project are documented in this file.

## Unreleased — 2026-12-11 (third pass: docs, examples and screenshots)

### Added

+ `examples/`: four sample SVG files to try the app with (mounting
  bracket, flange gasket, 12-tooth gear, engraved nameplate), drawn at
  final size in millimetres; all four verified through the real
  `File↘Import SVG` path.
+ `screenshots/`: six captures of a complete import → select →
  operation → simulation flow in both themes, embedded in the README.

### Changed

+ README: the project is presented as SVGcut+, a fork of SVGcut
  (Crawford Currie), itself a fork of jscut (Todd Fleming). The
  LICENSE & COPYRIGHT section keeps every copyright notice (Todd
  Fleming 2014, Crawford Currie 2024-2025) and adds Christian Brooks
  2026 for the SVGcut+ changes, with an explicit note that the rename
  does not change the GPL-3.0-or-later licence. Browser links now
  point at this fork's GitHub Pages deployment.
+ package.json: renamed `@cdot/svgcut` → `svgcut-plus`, with author,
  repository and homepage metadata (licence was already corrected to
  GPL-3.0-or-later in the first pass).
+ The deployed site gets an `index.html` redirect to `app.html`, so
  the Pages root URL no longer 404s (upstream behaves the same way);
  the repository homepage field now points at this fork's deployment.

## Unreleased — 2026-12-11 (second pass: pane layout and message history)

### Changed

+ The Messages pane moved to the top of the left sidebar, so the
  tutorial and alerts are visible immediately on first open; the
  right sidebar holds Tool Defaults, Material and Approximation.
+ The sidebar columns now scroll independently (capped at the viewport
  height), so the application chrome fits on screen without
  page-level scrolling.

### New

+ Each sidebar pane has its own accent colour (a coloured left edge)
  and a small icon, so panes are easy to tell apart at a glance:
  Operations (blue, scissors), Holding Tabs (amber, anchor), Gcode
  Generation (green, code), Messages (orange, speech bubble), Tool
  Defaults (violet, wrench), Material (teal, layers), Approximation
  (cyan, curve). Dark mode uses lighter shades of the same hues.
+ Message history: every message shown through `App.showAlert()`
  (including the tutorial steps) is now logged with a timestamp in the
  Messages pane, so messages can be re-read after the visible alerts
  have been dismissed. The log is capped at 200 entries, scrolls to
  the newest entry, and colour-codes entries by severity. The existing
  clear button clears the visible alerts and the history together. The
  history is per-session; it is not saved with projects.
+ Application branding: a slim banner across the top of the page shows
  "SVGcut+" with a scissors icon; the browser tab title and the
  default project name read "SVGcut+" as well (previously "New
  project"). The banner is theme-aware and the sidebars' scroll
  allowance accounts for its height. The project-name label that sat
  above the Messages pane was removed as duplicating the banner; the
  unsaved-changes marker (`*`) remains, and the default name is now a
  single constant (DEFAULT_PROJECT_NAME) in ProjectViewModel.
+ The theme toggle button carries a readable text label ("Light" /
  "Dark") next to its sun/moon icon, updated with the theme.
+ The theme toggle is now pinned to the right edge of the centre pane
  at every window width. It moved out of the navbar's menu list into a
  flex toolbar row: inside the navbar it only lined up by coincidence
  (the navbar-nav does not stretch — at 1920px the button sat ~210px
  short of the pane edge, and below ~1280px its content pushed the
  button out of the pane entirely).

## Unreleased — 2026-12-11

A review pass covering dark mode, UI modernisation, bug fixes, code
hygiene and build fixes. No behaviour changes to the Gcode pipeline;
the unit test suite (130 tests) passes before and after.

### New features

+ **Dark mode** (`src/Theme.js`, `app.html`, `css/SVGcut.css`).
    - Built on Bootstrap 5.3's native `data-bs-theme` support, so
      cards, modals, dropdowns, popovers, forms and buttons all theme
      automatically.
    - A theme toggle button (sun/moon icon) sits at the right of the
      toolbar. It shows `aria-pressed` state and an explanatory
      tooltip.
    - First use follows the system `prefers-color-scheme` preference;
      a manual toggle is persisted in `localStorage` under
      `svgcut-theme` and then wins over the system preference. System
      changes are followed live until the user chooses explicitly.
    - A tiny inline script in `app.html` applies the theme before the
      first paint, so dark-mode users don't get a flash of the light
      theme.
    - The theme is an application preference, not project data: it is
      deliberately not saved with projects or templates.
    - The SVG drawing surface (`#SVGPanel`) is styled as a light
      "sheet of paper" in both themes, so imported artwork (typically
      black strokes) stays visible in dark mode. Highlight colours
      (selection, combined geometry, tabs, toolpaths) are unchanged.
+ **Modern UI pass** (see "Changed" below).

### Changed

+ All form inputs now carry Bootstrap 5 form classes (`form-control`,
  `form-select`, `form-check-input`), replacing bare browser-default
  widgets. This is the single biggest visual update; knockout bindings
  and ids are untouched.
+ Dropdown menus restructured to the canonical Bootstrap 5 form
  (`<li><a class="dropdown-item">` instead of
  `<li class="dropdown-item"><a class="nav-link">`), giving correct
  hover/active/focus styling. The state classes used by the
  change/gcode activation logic (`change-activated`, `disabled`,
  `gcode-activated`) moved onto the anchors accordingly.
+ Dead Bootstrap 3 remnants removed: `class="control-label"` (34
  occurrences), `<strong class="caret">` markup, and the stale
  `data-toggle="collapse"` attribute (the menu-close logic in
  `src/SVGcut.js` now targets `#ProjectDropdown` directly and null-guards
  `Dropdown.getInstance`).
+ Destructive actions (delete operation, delete tabs, delete browser
  project) use `btn-outline-danger`; the "No" button in the data-loss
  confirmation uses `btn-outline-secondary`.
+ The selection summary in the toolbar is a flex "pill" instead of an
  inline-styled table; its inline styles moved into the stylesheet.
+ Hardcoded light-mode colours in `css/SVGcut.css` replaced with
  Bootstrap CSS variables (`--bs-tertiary-bg`, `--bs-warning-bg-subtle`,
  `--bs-form-invalid-color`, `--bs-link-color`, `--bs-tertiary-color`)
  so they adapt to the theme.
+ Validation messages restyled from white-on-red blocks to theme-aware
  invalid-colour text; pane error highlighting uses
  `--bs-warning-bg-subtle`.
+ The disabled-menu-item dimming switched from `filter: contrast(30%)`
  (which rendered badly on dark backgrounds) to `opacity: 0.55`.
+ Subtle card shadows and smooth colour transitions when switching
  themes.
+ The Gcode text view gets a subtle background, padding and rounded
  corners.
+ `#SimulationCanvas` width changed from `100vw` to `100%` (100vw
  includes the scrollbar width and can overflow the modal).

### Fixed

+ **Deleting a browser project deleted the wrong project.** The delete
  flow (`ProjectViewModel.deleteProjectFromBrowser`) removed the
  *current* project (`projectName`) instead of the project selected in
  the "Open Project" dropdown (`selectedProject`), and the confirmation
  modal displayed the wrong name too. Both now use `selectedProject`.
+ **Deleting a browser project crashed when no projects had ever been
  saved** (`JSON.parse(null)` → `delete null[name]` threw). Missing
  storage is now treated as empty, and a missing selection is reported
  with a new "No project selected" alert instead of opening the
  confirmation modal.
+ The native `alert()` in the delete-project flow was replaced with the
  application's own alert system (two new messages:
  `projectDeletedFromBrowser`, `noProjectSelected`), and the project
  list now refreshes after a delete.
+ **The "Open Project" modal showed a stale project list.** The list
  was only populated once at page load; it is now refreshed every time
  the modal is shown (`show.bs.modal`), and the stale selection is
  cleared. The status text is now a computed (`browserProjectsMessage`)
  so it updates with the list.
+ **The simulation modal's help text was never displayed.** The
  `<canvas>` element was self-closed (`<canvas ... />`), which is
  invalid HTML: the following `<ul>` was parsed as the canvas's
  (unrendered) fallback content. All self-closed non-void elements
  (`<button>`, `<canvas>`, `<p>`) are now properly closed.
+ The "In Browser" save-project button had a malformed knockout
  binding (`enabled:` with an empty expression); the stray binding was
  removed.
+ Accessibility: two `arial-labelledby` typos fixed
  (ViewGcodeModal, ConfirmDataLossModal), an
  `aria-labelledby="projectDropdown"` case mismatch fixed (ids are
  case-sensitive; the id is `ProjectDropdown`), the data-loss modal's
  close button `aria-label` changed from "Back" to "Close", and
  invalid `href="#"` attributes were removed from `<button>` elements.
+ Invalid CSS fixed: `.helper:hover { color: "blue"; }` (quoted colour
  values are invalid and the declaration was silently dropped) now uses
  `var(--bs-link-color)`.
+ `package.json` declared `"license": "MIT"` while the project is
  GPL-3.0 (per README and COPYING); corrected to `GPL-3.0-or-later`.
  The empty `description` was filled in.

### Code hygiene / build

+ `npm run lint` is clean again. It previously reported five problems:
    - removed the unused private `#map` method (and a stale commented
      debug line) in `src/Gcode.js`;
    - removed the unused private `#stopAtTime` field in
      `src/Simulation.js`;
    - removed a trailing space in `src/MaterialViewModel.js`;
    - `src/ViewModel.js` no longer indexes the imported `Constants`
      namespace dynamically (eslint `import/namespace` could not
      validate it); MIN/MAX/DEFAULT are imported by name. `limited()`
      is now documented.
+ Removed unused dependencies: `assert` (tests use chai; the app
  defines its own `window.assert`), `node` and `nvm` (npm packages that
  are not used by the project at all — npm even warns that `nvm` is
  "NOT the correct nvm"), and `bootstrap-slider` (loaded by `app.html`
  but never used; the simulation time control is a native
  `form-range`). The webpack config no longer copies or relinks the
  slider assets.
+ `webpack` moved from `dependencies` to `devDependencies` (build-only).
+ Deleted `src/getScript.js` — a leftover utility imported by nothing.
+ Added `.npmrc` with `allow-git=root`: npm 12+ blocks git dependencies
  by default (`EALLOWGIT`), which broke `npm install` for this
  repository's `github:`-pinned `@flatten-js/core`. The pinned commit
  (the upstream `v1.6.2` tag) is kept deliberately; the equivalent
  npm-registry tarball is a different build, so the git pin stays.
+ GitHub Pages workflow: node-version 18 (EOL) → 22; the workflow
  header comment still said "SVG2Gcode" (the project's old name) and
  now says SVGcut.
+ Removed dead CSS rules inherited from the jscut template
  (`body > .container`, `.container .text-muted` — neither selector
  matches anything in `app.html` — and an empty `.detail-table` rule).

### Known issues not addressed (deliberately)

+ Element ids inside the operations/tabs `foreach` templates are
  repeated for every row (e.g. `id="OpEnabled"`), which is invalid
  HTML and makes `label for=` associations point at the first row.
  Fixing this properly requires per-row generated ids
  (`attr: {id: ...}` with `$index()`) plus matching dynamic label
  associations; it was left out of this pass to limit risk to the
  knockout binding layer.
+ Two `TODO` comments remain in `src/Gcode.js` (nearest-end routing)
  and `src/Simulation.js` (binary search for timestep lookup); both
  are feature-level improvements, not defects.