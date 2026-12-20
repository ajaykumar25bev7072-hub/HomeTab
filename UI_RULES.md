# HomeTab UI Rules

This file describes the locked UI architecture and design tokens of HomeTab.
Follow these rules for every new component.

## 1. Layout: Three Zones

`src/App.jsx` locks the viewport with:

```
min-h-screen w-full overflow-hidden select-none flex flex-col justify-between p-6
```

| Zone | Element | Contents |
| --- | --- | --- |
| Top HUD | `<header className="relative z-20 flex h-10 items-center justify-between">` | Left: To-Do trigger. Right: Quick Apps, Bookmarks, Settings triggers with `gap-2.5`. |
| Center Hero | `<main className="relative z-10 flex flex-col items-center justify-center w-full max-w-2xl mx-auto gap-5 my-auto">` | Clock, SearchBar, ShortcutsGrid. The fixed `gap-5` keeps the vertical rhythm when the clock style changes. |
| Bottom HUD | `<footer className="relative z-20 flex h-10 items-center justify-between">` | Left: File viewer, Focus tools, Zen. Right: AI dock. The center slot is reserved. |

Do not add fixed-position trigger buttons inside widgets. The HUD owns the
triggers. Widgets render only their panel and receive `isOpen` / `onClose`.

## 2. Design Tokens

All tokens live in `src/index.css`. Do not hardcode colors or glass styles in
components.

### Dark theme (`:root`)

| Token | Value |
| --- | --- |
| `--surface-glass` | `rgba(15, 18, 24, var(--glass-opacity))` |
| `--surface-glass-hover` | `rgba(28, 33, 44, calc(var(--glass-opacity) + 0.12))` |
| `--border-glass` | `rgba(255, 255, 255, 0.14)` |
| `--border-glass-strong` | `rgba(255, 255, 255, 0.25)` |
| `--text-primary` | `#f8fafc` |
| `--text-secondary` | `#cbd5e1` |

### Light theme (`[data-theme="light"]`)

| Token | Value |
| --- | --- |
| `--surface-glass` | `rgba(255, 255, 255, calc(var(--glass-opacity) + 0.16))` |
| `--surface-glass-hover` | `rgba(255, 255, 255, calc(var(--glass-opacity) + 0.26))` |
| `--border-glass` | `rgba(15, 23, 42, 0.12)` |
| `--border-glass-strong` | `rgba(15, 23, 42, 0.22)` |
| `--text-primary` | `#0f172a` |
| `--text-secondary` | `#334155` |

### Accent and Material tokens

`--accent-primary`, `--accent-hover`, `--glass-opacity` and the `--md-*`
tokens stay for existing widgets. `App.jsx` sets `data-theme`,
`--accent-primary` and `--glass-opacity` on `<html>` (`document.documentElement`),
and `--md-primary` on the app root. `--glass-opacity` must stay on `<html>`
because the `--surface-glass` tokens resolve on `:root`.

## 3. Utility Classes

Use these classes for every surface:

- `.ui-glass`: the only glass surface. Blur, border, shadow and text color.
- `.ui-glass-interactive:hover`: hover state for a clickable glass surface.
- `.ui-icon-btn`: 40px round icon button. Includes the `.ui-glass` surface and
  the interactive hover state.
- `.ui-backdrop`: scrim behind modals and drawers.
- `.ui-wallpaper-fallback` and `.ui-shader-preview-*`: static CSS backgrounds.

Rules:

1. No inline `style` on surfaces. Inline styles are allowed only for dynamic
   values: the Clock drag offset, accent swatch colors and the root CSS tokens.
2. No ad-hoc glass classes (`bg-black/40`, `backdrop-blur-md`, `bg-white/10`).
3. No `m3-glass` class. It was replaced by `.ui-glass`.
4. `FaviconBadge.jsx` is the only favicon renderer. Domain lookup uses
   `getHostname` from `src/utils/links.js`.

## 4. Background and Contrast

`Background.jsx` renders the wallpaper, then a fixed contrast scrim above it:

```
pointer-events-none fixed inset-0 bg-[radial-gradient(circle_at_center,rgba(0,0,0,0.12)_0%,rgba(0,0,0,0.52)_100%)]
```

The scrim keeps text readable on bright wallpapers.

## 5. Error Handling

`src/main.jsx` wraps `<App />` in `ErrorBoundary`. A crash shows a `.ui-glass`
recovery card with one **Reset UI & Reload** button. The button clears the
known UI settings in `localStorage` and reloads the page.

## 6. Storage and Links

- `src/utils/links.js`: `sanitizeLinkUrl` strips control characters, rejects
  `javascript:`, `data:`, `vbscript:` and other non-http(s) schemes, and adds
  `https://` when no scheme is present. `getHostname` parses the domain.
- `src/hooks/useLocalStorage.js`: reading a missing key, corrupted JSON or a
  blocked storage never throws. The hook falls back to `defaultValue`.
- Do not rename or delete storage keys, the IndexedDB name `HomeTabDB`, or
  stored data shapes.

## 7. Chrome API Fallback

Every `chrome.*` call must check for the API first. In a normal web page
`globalThis.chrome` is undefined. `BookmarksWidget.jsx` falls back to saved
`localStorage` bookmarks and shows a note for Recently Closed. The app must run
the same on the web and as an unpacked MV3 extension.

## 8. Build Pipeline

- `vite.config.js`: `base: './'` and `build.sourcemap: false`.
- `npm run build` and `npm run build:ext` both run `vite build`.
- `public/manifest.json` (MV3) overrides the new tab with `index.html`.
- `.github/workflows/release.yml` runs `npm ci`, `npm run lint`,
  `npm run build`, zips `dist/` to `hometab-extension.zip` and uploads it as a
  build artifact on every push to `main`.
