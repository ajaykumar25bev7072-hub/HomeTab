# AGENTS.md — HomeTab AI Engineering & Material You Rulebook

This file is the contract for every human or AI agent that changes HomeTab. Read it before you edit code.

---

## 1. What HomeTab is

HomeTab is a Chrome new-tab replacement. It shows a clock, a search pill, shortcuts, a to-do list, bookmarks, a weather pill, a local file viewer, a focus timer with a scratchpad and an AI speed dial on one page. A dropped file opens the viewer from any place on the page, and an error boundary catches a crash.

- The app lives in the `hometab/` folder. The docs (`AGENTS.md`, `README.md`, `PRIVACY.md`, `CONTRIBUTING.md`) sit at the top of that folder.
- The Chrome manifest is `hometab/public/manifest.json` (Manifest V3, version `1.0.0`). It asks for `bookmarks` and `sessions` only.
- There are no user accounts, no backend and no network calls except the ones listed in `PRIVACY.md`.

---

## 2. Stack (keep these versions)

| Layer | Package | Version |
| --- | --- | --- |
| UI | `react`, `react-dom` | `^19.2.8` |
| Build | `vite`, `@vitejs/plugin-react` | `^8.3.0`, `^6.1.1` |
| Styling | `tailwindcss`, `@tailwindcss/postcss` | `^4.3.3` |
| Animation | `framer-motion` | `^14.3.0` |
| Icons | `lucide-react` | `^1.59.0` |
| Drop targets | `react-dropzone` | `^20.2.1` |
| File preview | `docx-preview`, `xlsx`, `jszip` | `^0.4.1`, `^0.18.5`, `^3.10.2` |
| Lint | `eslint`, `eslint-plugin-react-hooks`, `eslint-plugin-react-refresh` | `^10.10.0`, `^7.1.1`, `^0.5.6` |

Rules:

- JavaScript and JSX only. Do not add TypeScript.
- Do not add a state library, a router, a CSS-in-JS library or a second icon set.
- Do not add a dependency when the browser or an existing package can do the job.
- Tailwind v4 is configured through `@tailwindcss/postcss`. Do not add a `tailwind.config.js` change without a reason.

---

## 3. Commands

```bash
cd hometab
npm install
npm run dev      # Vite dev server on http://localhost:5173
npm run lint     # ESLint 10, flat config
npm run build    # Vite production build into hometab/dist
npm run preview  # Serve the built files
```

There is no test runner. The verification gate is the lint and build pair in section 8.

---

## 4. Architecture map

```text
hometab/
├── index.html                  # Mount point, loads /src/main.jsx
├── vite.config.js              # React plugin, base '/'
├── eslint.config.js            # js.recommended + react-hooks + react-refresh
├── public/
│   ├── manifest.json           # MV3, newtab override, permissions
│   └── favicon.svg
└── src/
    ├── main.jsx                # createRoot + StrictMode + ErrorBoundary
    ├── App.jsx                 # Page layout, settings state, global keys,
    │                           # window file-drop overlay
    ├── index.css               # Tailwind import, MD tokens, .m3-glass
    ├── components/             # One component per file
    ├── constants/              # default links, background presets
    ├── hooks/useLocalStorage.js
    └── utils/                  # links.js, wallpaperDB.js, imageProcessor.js
```

Layering rules:

- `main.jsx` wraps `<App />` in `ErrorBoundary`. Do not remove the boundary: a crash must never show a blank tab.
- `App.jsx` owns the page layout and the settings values. Widgets receive props.
- Widgets read and write their own lists through `useLocalStorage`.
- Only one floating panel is open at a time. `App.jsx` closes the others when one opens.
- `Escape` closes every panel. `App.jsx` also listens for it globally.

---

## 5. Storage layer

### 5.1 Settings — `localStorage` through `useLocalStorage`

`src/hooks/useLocalStorage.js` holds the only approved way to store a setting.

```js
import { useLocalStorage } from '../hooks/useLocalStorage.js'

const [themeMode, setThemeMode] = useLocalStorage('themeMode', 'dark')
```

- Values are JSON encoded under a plain key. Settings survive a reload.
- Every write dispatches a `hometab:setting-change` custom event on `window`, with `detail: { key, value }`.
- Every hook instance listens for that event, so two components that use the same key never show different values.
- The hook is a drop-in for `useState`: the setter accepts a value or an updater function.
- Do not call `localStorage` directly in a component. Use `getSetting` or `setSetting` only for one-off reads outside React, as `SettingsDrawer.jsx` does for the backup.
- Never store an image in `localStorage`. The 5 MB quota is too small. Use IndexedDB.

### 5.2 Wallpapers — IndexedDB `HomeTabDB`

`src/utils/wallpaperDB.js` wraps one database.

| Item | Value |
| --- | --- |
| Database | `HomeTabDB`, version `1` |
| Object store | `wallpapers` |
| Key | `current` (one wallpaper at a time) |
| API | `saveWallpaper(blob)`, `getWallpaper()`, `deleteWallpaper()` |

- Each function resolves to `false` or `null` on failure. They never throw. A blocked IndexedDB (private window) must not break the page.
- `src/utils/imageProcessor.js` resizes the upload to at most 1920×1080 and encodes it as JPEG at quality 0.85 before the save.
- `Background.jsx` reads the blob, makes one object URL, and calls `URL.revokeObjectURL` in the effect cleanup. Follow that pattern for every blob URL.

### 5.3 Stored keys

`shortcuts`, `aiTools`, `bookmarks`, `todos`, `themeMode`, `accentColor`, `glassOpacity`, `clockFormat`, `clockStyle`, `showSeconds`, `clockPosition`, `zenMode`, `showShortcuts`, `showAiDock`, `showTodos`, `showBookmarks`, `searchEngine`, `backgroundGradient`, `backgroundImage`, `scratchpad`.

The Focus Timer in `FocusToolsPopover.jsx` keeps no key. It holds its countdown in page memory, so a reload returns it to 25:00.

To add a key to the JSON backup, add it to `BACKUP_KEYS` in `SettingsDrawer.jsx`. The import path restores only the keys in that list.

### 5.4 Local file preview

`src/components/FileViewerModal.jsx` is the only place that reads a file the user picked. `App.jsx` loads it with `React.lazy`, so its code is not part of the first page load.

- Every read uses the browser File API: `FileReader`, `file.arrayBuffer()`, or one object URL for PDF and media. The URL is released in an effect cleanup.
- `docx-preview`, `xlsx` and `jszip` are pulled in with a dynamic `import()` inside the handler, never at the top of the file.
- A long read can finish after the user picks another file. Keep the `processingIdRef` guard and check it before every `setState`.
- Never add a request to a preview path. The viewer must work with the network off.
- The modal is a `.m3-glass` panel with `rounded-[28px]`. Do not put a solid `bg-*` class on the same element.
- A file dropped anywhere on the window arrives through the `initialFile` prop. The window listeners in `App.jsx` act only when `event.dataTransfer.types` includes `Files`, so a widget or text drag is never caught. Keep that check.
- A pasted PDF or image link is loaded by the browser from the host in the link. The viewer sends no request of its own, and it stores no link.

### 5.5 Focus tools

`src/components/FocusToolsPopover.jsx` holds the Focus Timer and the Scratchpad in one popover.

- The timer counts from a target time in `endAtRef`, not from a tick counter, so a slow frame cannot make it drift.
- The countdown writes `document.title` as `mm:ss • Focus` (or `• Break`) while it runs, and sets `New Tab` when it pauses, resets or unmounts.
- The scratchpad is the only stored value. It uses `useLocalStorage('scratchpad', '')`, so it saves on every keystroke.
- Do not move timer state into `localStorage`. A countdown is not a setting.

---

## 6. Material You rules (strict)

1. **Surfaces.** Every floating panel, card and pill uses `.m3-glass` from `index.css`. Do not write a new backdrop blur by hand. `.m3-glass` reads `--glass-opacity` and clamps it between `0.05` and `0.96`.
2. **Tokens.** Colors come from the `--md-*` variables in `index.css`:
   `--md-surface`, `--md-surface-container`, `--md-surface-container-high`, `--md-on-surface`, `--md-on-surface-variant`, `--md-primary`, `--md-on-primary`, `--md-primary-container`, `--md-on-primary-container`, `--md-outline-variant`.
   Never hard-code `#0f0f0f`, `bg-black` or `text-white` for a surface or a label. Use `text-[var(--md-on-surface)]` and its siblings.
3. **Accent.** The user picks one hex color. `App.jsx` writes it to `--accent-primary`, and `index.css` mixes every container tone from it with `color-mix()`. Do not add a second accent color.
4. **Shapes.**
   - Cards, drawers and menus: `rounded-[28px]`.
   - Buttons, tabs, rows, chips and pills: `rounded-full`.
   - Square icon buttons in the header: `rounded-2xl`, `h-11 w-11`.
5. **Icons.** Every site or app icon uses `<FaviconBadge url={url} size="sm|md|lg" />`. It draws the tonal circle and falls back to a Lucide `Globe`. Do not add an `<img>` to the Google favicon endpoint in a component, and do not add a letter or emoji fallback.
6. **Lucide only.** All other icons come from `lucide-react`, with `strokeWidth={1.5}` or `{1.75}` and `aria-hidden="true"` when the icon is decorative.
7. **Motion.** Animate with Framer Motion. Panels use a spring: `{ type: 'spring', stiffness: 300, damping: 24 }`. Fades use `duration: 0.15` to `0.22`. Respect the existing pattern; do not add CSS keyframe animations.
8. **No `window.prompt()`, `window.confirm()` or `window.alert()`.** Use `LinkModal.jsx` for link input and the Material You status line for feedback.
9. **Light and dark.** Both themes are driven by `data-theme` on `<html>`. A new surface must be readable in both. Test both.
10. **Accessibility.** Give every icon-only button an `aria-label`. Give dialogs `role="dialog"` and a label. Keep the focus ring: `focus:outline-none focus:ring-2 focus:ring-[var(--md-primary)]`.
11. **Typography.** The page font is `Google Sans Flex`. Use Tailwind weights: `font-light` for the page, `font-medium` for buttons and section titles.

---

## 7. Link safety

- Every URL passes through `sanitizeLinkUrl(rawUrl)` from `src/utils/links.js` before it renders in an `href`, before it opens, and before it is saved.
- `sanitizeLinkUrl` returns `null` for a non-string, a blank string or a `javascript:` URL, and adds `https://` when the protocol is missing. Treat `null` as "drop this row".
- Use `getHostname(url)` for captions. It strips `www.` and returns `''` on a bad URL.
- Keep both helpers in `src/utils/links.js`. Do not export a helper from a `.jsx` file: the `react-refresh` lint rule fails the build.
- Open external links in the same tab unless the design says otherwise. Never build an `href` with a template string that skips `sanitizeLinkUrl`.

---

## 8. Definition of done

Run this before you report that a task is complete:

```bash
cd hometab && npm run lint && npm run build; echo "EXIT=$?"
```

- The exit code must be `0`.
- The build must place `dist/index.html` and `dist/manifest.json` in place.
- Fix the cause of a failure. Do not disable a rule, add an inline `eslint-disable` or delete an assertion to pass.

Code habits that keep the gate green:

- `react-refresh` requires one component export per `.jsx` file. Put constants and helpers in `src/constants/` or `src/utils/`.
- `react-hooks` forbids calling `setState` directly in an effect body. Compute the value during render, or update it in an event handler or a callback.
- Return a cleanup function from every effect that adds a listener, a timer, an interval or a `requestAnimationFrame`.
- Guard an async callback with an `isActive` ref or a cancelled flag before it calls `setState`.
- Read the current state in a setter with the updater form: `setValue((current) => ...)`.

---

## 9. Constraints

- Do not change the files in `hometab/public/` without checking the manifest and the Chrome Web Store rules.
- The manifest asks for `bookmarks` and `sessions` only. Do not add `tabs`, `host_permissions`, a `background` service worker or a `content_scripts` entry without a written reason, because a new host permission delays the store review.
- Do not add analytics, telemetry, remote config or a tracking pixel.
- Do not send stored data anywhere. There is no sync.
- Keep the page usable when every optional API is missing: no `chrome.*`, no IndexedDB, no geolocation, no network. The page must render and the widgets must degrade to a clear message or a hidden state.
