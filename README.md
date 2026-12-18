# HomeTab


## ✨ HomeTab v1.0.0 — Material You New Tab & Offline Universal File Viewer

**HomeTab** is a lightweight, 100% privacy-first Chrome & Edge New Tab extension built with **Material You (M3)** dynamic theming, interactive WebGL shaders, and a built-in offline document quick-viewer.

### 🚀 Highlights
- **Dynamic Material You (M3) Theme:** Real-time Hex color studio with curated tonal swatches, Light/Dark mode, and theme-aware `.m3-glass` obsidian frosted surfaces.
- **Interactive Live Shaders:** Choose from **Aurora** (2D Simplex Noise curtains), **Galaxy** (4-layer parallax starfield with mouse repulsion), **Neon Glyphs** (cascading matrix characters), or upload custom wallpapers stored locally in IndexedDB.
- **100% Offline Universal File Viewer:** Drag and drop any file anywhere onto your New Tab page—or click the **Preview** pill injected next to document links on any webpage—to preview **PDF, Word (`.docx`), PowerPoint (`.pptx`), Excel/CSV (`.xlsx`, `.csv`), Images, Audio/Video, and Code** locally in your browser.
- **Built-In Productivity:** Live **Chrome Bookmarks & Recently Closed Tabs** recovery, **Quick Apps 3×3** launcher, **AI Tools** speed dial, **Pomodoro Focus Timer** (with live tab title countdown), **Auto-Saving Scratchpad**, **To-Do Tasks**, **Local Weather Pill**, **Zen Mode**, and **JSON Backup/Restore**.
- **Zero-Bloat & Private:** Minimal 2-permission Manifest V3 (`bookmarks`, `sessions`), zero analytics, and zero external data collection.

### 📦 Quick Installation (Chrome / Brave / Edge / Arc)
1. Download **`HomeTab-v1.0.0.zip`** below and extract it to a folder on your PC.
2. Open `chrome://extensions` (or `edge://extensions`) and enable **Developer mode** in the top-right corner.
3. Click **Load unpacked** and select the extracted folder.


**A Material You new-tab page for Chrome, with a local file viewer.**

HomeTab replaces your new tab with one calm page: a clock, a search pill, your shortcuts, your tasks, your bookmarks and the weather. A file button opens a local document preview. You pick one accent color, and every surface follows it.

No account. No analytics. No server. Your data stays in your browser.

> **Version 1.0.0**, the first stable release.

---

## Features (v1.0)

### Material You theming

- **One accent, everywhere.** Pick a color with the native hex picker or one of five swatches (Ocean, Sage, Lavender, Terracotta, Rose). Every container, ring and label is mixed from that color with `color-mix()`.
- **Light and dark.** A toggle on the drawer swaps the full Material Design 3 color set. Both themes are checked for contrast.
- **Glass surfaces.** One `.m3-glass` utility gives every card the same frosted surface. The opacity slider moves it from 5% to 96%.
- **M3 shapes.** Cards and panels use the 28px corner. Buttons, tabs, rows and pills are full circles.
- **Google Sans Flex.** The page uses the Material typography family.

### Local Doc Preview (100% offline)

One file button in the bottom-left corner opens the file viewer. Drop a file anywhere on the page, drop it in the viewer, or click to pick one. You can also paste a direct PDF or image link and press **Preview**.

| File type | What you see |
| --- | --- |
| PDF | The full document, page by page |
| DOCX | The formatted document, by `docx-preview` |
| XLSX, XLS, CSV | A table, with one tab per sheet |
| PPTX | The text of each slide, with Previous and Next |
| PNG, JPEG, GIF, WebP, SVG | The image |
| MP3, WAV, OGG | An audio player |
| MP4, WebM | A video player |
| TXT, MD, JSON, JS, TS, CSS, HTML, XML, LOG | The text, with a **Copy Text** button |

- **Drop anywhere.** Drag a file onto any part of the page. A frosted overlay says "Drop file anywhere to preview", and the viewer opens with that file when you let go. A drag of the clock or of text is never affected.
- **Direct link preview.** Paste a PDF or image link in the empty viewer and press **Preview**. The browser loads the link from that site. HomeTab stores no link and keeps no copy.
- Every local preview is decoded on your device with the browser File API. No file is uploaded.
- The viewer makes no network request for a local file. It works offline.
- A file that cannot be shown gets a short message with its name, size and type.
- The viewer is loaded on demand, so the new-tab page does not carry its code until you open it.

### Focus Timer and Scratchpad

One timer button in the bottom-left pill opens a compact frosted panel with two pill tabs.

- **Focus Timer.** A 25-minute Focus preset and a 5-minute Break preset. **Start**, **Pause** and **Reset** are pill buttons.
- **Live tab title.** While the timer runs, the tab title shows the countdown, for example `24:59 â€¢ Focus`. It goes back to `New Tab` when you pause or reset.
- **Scratchpad.** A small textarea that saves on every keystroke under the `scratchpad` key, with **Copy** and **Clear** buttons.
- Both tools stay on your device. The timer keeps no stored key, so a reload returns it to 25:00.

### Graceful error screen

- An error boundary wraps the whole page. A runtime crash shows a Material You panel instead of a blank tab.
- **Reload Dashboard** reloads the page. **Reset Corrupted Settings** removes the stored settings that may have caused the crash, then reloads.
- The boundary uses only the `--md-*` theme variables, so it is readable in both themes.

### Wallpaper uploader (IndexedDB)

- Drag and drop an image with `react-dropzone`, or paste a direct image URL, or pick one of the built-in gradients.
- The upload is resized to at most 1920Ã—1080 and converted to JPEG at quality 0.85, so the new tab stays fast.
- The image is stored as a blob in IndexedDB (`HomeTabDB` â†’ `wallpapers` â†’ `current`). It is not limited by the 5 MB `localStorage` quota.
- Image previews use one blob URL, and HomeTab releases it on cleanup.

### Live Chrome bookmarks and Recently Closed

- The Bookmarks panel reads your real Chrome bookmark tree and updates when a bookmark changes.
- A search field filters the list as you type.
- The **Recently Closed** tab lists the last eight closed tabs or windows, so you can open one again.
- On a normal web page, where `chrome.bookmarks` does not exist, the panel falls back to a saved list that you can edit.

### Quick Apps launcher

- A 3Ã—3 grid of nine everyday apps: Gmail, Drive, Calendar, YouTube, Maps, Translate, Docs, Keep and Meet.
- Each tile shows the real site icon in a tonal circle that follows your accent.

### AI Tools speed dial

- A floating action button opens your AI tools as round icon tiles. The first five valid links are shown.
- The search pill has a second dropdown with the same tools, so you can reach one without leaving the field.
- Add, edit and remove a tool in Settings. The list is stored locally.

### Weather pill (Open-Meteo)

- One small pill under the clock: icon, condition and current temperature.
- It asks for your location only when you click **Enable Weather**. If you say no, it shows a default city.
- Open-Meteo needs no API key and no account.
- If the request fails, the pill becomes a **Retry** button. It never blocks the page.

### Smart search

- One field for both jobs. Text that looks like a URL opens as a URL; other text goes to your search engine.
- Engines: Google, Bing, DuckDuckGo and Brave.
- The engine picker is a pill on the right side of the field and is remembered.

### To-do tasks

- A persistent task list with animated checkboxes.
- Tasks are saved under the `todos` key and survive a reload.
- Show or hide the widget in Settings.

### Clock

- Digital (M3 tonal style) or analog (smooth SVG sweep).
- 12-hour or 24-hour format, with an optional seconds pill.
- Drag the clock to a new place on the page. The position is remembered.

### Zen Mode

- One click hides the search pill, the shortcuts, the widgets, the file button and the AI button, and leaves the clock and the wallpaper.
- The same click brings everything back.

### Keyboard shortcuts

| Key | Action |
| --- | --- |
| `/` | Focus the search field |
| `Ctrl` + `K` (or `Cmd` + `K`) | Focus the search field |
| `Escape` | Close the open panel or the file viewer, or leave the field |

`/` and `Ctrl` + `K` do nothing while you type in a field or while a panel is open. In Zen Mode, the search key leaves Zen Mode first and then focuses the field.

### JSON backup and restore

- **Export Backup** writes `hometab-backup.json` with your shortcuts, AI tools, bookmarks, tasks, theme, clock and display settings.
- **Import Backup** reads that file, restores every key it finds, and reloads the page.
- A file that is not JSON, or holds no HomeTab setting, is rejected with a short message.
- The wallpaper stays on the device and is not part of the backup.

### Private by design

- No account, no analytics, no tracking, no remote config.
- Permissions are only `bookmarks` and `sessions`. No host permission, no content script.
- Read the full policy in [`PRIVACY.md`](PRIVACY.md).

---

## Tech stack

| Layer | Choice |
| --- | --- |
| UI | React 19 + React DOM 19 |
| Build | Vite 8 |
| Styling | Tailwind CSS v4 with hand-written Material 3 tokens |
| Animation | Framer Motion 14 |
| Icons | Lucide React |
| Drop targets | react-dropzone |
| File preview | docx-preview, xlsx, jszip |
| Crash guard | React error boundary in `src/components/ErrorBoundary.jsx` |
| Settings storage | `localStorage` through a `useLocalStorage` hook |
| Wallpaper storage | IndexedDB (`HomeTabDB`) |
| Extension | Chrome Manifest V3 |

---

## Installation

### Option A â€” Local development

Needs Node.js 20 or newer. Run these commands in the app folder.

```bash
git clone https://github.com/YOUR_USERNAME/HomeTab.git
cd HomeTab/hometab
npm install
npm run dev
```

Open <http://localhost:5173>.

The dev server has no `chrome.*` API, so the live bookmarks and the Recently Closed list need the extension build below. The file viewer works in both modes.

### Option B â€” Load as an unpacked Chrome extension

Run these commands in the app folder (`HomeTab/hometab`).

```bash
npm install
npm run build
```

1. Open `chrome://extensions/`.
2. Turn on **Developer mode** (top right).
3. Click **Load unpacked** (top left).
4. Select the `HomeTab/hometab/dist` folder.
5. Open a new tab. HomeTab is now your new-tab page.

After you change the code, run `npm run build` again and press the reload button on the extension card.

### Other scripts

```bash
npm run lint      # ESLint
npm run build     # Production build into dist/
npm run preview   # Serve the built files locally
```

---

## Using HomeTab

| Where | What you can do |
| --- | --- |
| Top right | Settings, Bookmarks, and the Quick Apps grid |
| Bottom right | AI speed dial button |
| Bottom left | File viewer, focus timer and scratchpad, then the Zen Mode toggle |
| Under the clock | Weather pill; the search field and the shortcuts sit below it |
| Settings drawer | Theme, accent, glass opacity, wallpaper, clock, widgets, shortcuts, AI tools, backup and restore |

The page keeps one panel open at a time. `Escape` closes it.

---

## Project structure

```text
hometab/
â”œâ”€â”€ AGENTS.md               # Engineering and Material You rulebook
â”œâ”€â”€ PRIVACY.md              # Chrome Web Store privacy policy
â”œâ”€â”€ CONTRIBUTING.md         # Setup, checks and review flow
â”œâ”€â”€ README.md               # This file
â”œâ”€â”€ public/
â”‚   â”œâ”€â”€ manifest.json       # MV3 manifest and new-tab override
â”‚   â””â”€â”€ favicon.svg
â”œâ”€â”€ src/
â”‚   â”œâ”€â”€ components/         # Clock, SearchBar, widgets, FileViewerModal,
â”‚   â”‚                       # FocusToolsPopover, ErrorBoundary
â”‚   â”œâ”€â”€ constants/          # Default links and background presets
â”‚   â”œâ”€â”€ hooks/              # useLocalStorage
â”‚   â”œâ”€â”€ utils/              # links, IndexedDB wallpapers, image resize
â”‚   â”œâ”€â”€ main.jsx            # Mounts App inside ErrorBoundary
â”‚   â”œâ”€â”€ App.jsx             # Page layout and settings state
â”‚   â””â”€â”€ index.css           # Tailwind, MD3 tokens, .m3-glass
â”œâ”€â”€ index.html
â””â”€â”€ vite.config.js
```

---

## Data and privacy in one table

| Data | Where it lives | Leaves the device? |
| --- | --- | --- |
| Settings, tasks, links, scratchpad | `localStorage` | No |
| Wallpaper image | IndexedDB `HomeTabDB` | No |
| Files you preview | Page memory only | No |
| Chrome bookmarks | Chrome, read-only in the panel | No |
| Recently closed tabs | Chrome sessions API, read-only | No |
| Weather | Not stored | Coordinates go to Open-Meteo |
| Search text | Not stored | Goes to the engine you picked |
| A PDF or image link you preview | Not stored | The browser loads it from the site you typed |

---


## HomeTab - Preview:
<img width="1914" height="963" alt="Screenshot 2026-12-14 220845" src="https://github.com/user-attachments/assets/a4f33e30-05df-45ec-b097-4741c8da6196" />
<img width="1919" height="957" alt="Screenshot 2026-12-12 212158" src="https://github.com/user-attachments/assets/db8ef29f-952c-474d-9950-48527d027740" />
<img width="1919" height="967" alt="Screenshot 2026-12-12 220624" src="https://github.com/user-attachments/assets/70877389-f5f8-42a0-adeb-e28b0438245a" />
<img width="1919" height="966" alt="Screenshot 2026-12-19 001054" src="https://github.com/user-attachments/assets/cb376ab9-b940-47dc-9a9a-8ba4b84ccb6b" />
<img width="1919" height="963" alt="Screenshot 2026-12-19 001127" src="https://github.com/user-attachments/assets/e0ad2203-f371-47c9-a4c1-85a75d32a6d2" />
<img width="1919" height="972" alt="Screenshot 2026-12-19 001104" src="https://github.com/user-attachments/assets/29d0ab3b-1c50-4f50-801d-1553790ba55d" />




## Contributing

Read [`CONTRIBUTING.md`](CONTRIBUTING.md) for setup and the review flow, and [`AGENTS.md`](AGENTS.md) for the design rules. Every pull request must pass:

```bash
npm run lint && npm run build
```

with exit code `0`.

---

## License

Released under the [MIT License](LICENSE).
