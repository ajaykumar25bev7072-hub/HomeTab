# HomeTab Privacy Policy

**Last updated: December 14, 2026**

HomeTab is a Chrome new-tab page. It is local-first: your data stays on your own computer. There are no user accounts, no analytics and no data collection.

---

## 1. Summary

| Question | Answer |
| --- | --- |
| Do I need an account? | No. |
| Do you collect my data? | No. |
| Do you use analytics or tracking? | No. |
| Do you sell or share data? | No. There is no data to sell. |
| Do you run a server? | No. HomeTab has no backend. |
| Where are my settings kept? | In your browser, on your computer. |
| Where are the files I preview? | In page memory only. They are never uploaded. |
| Can I export my data? | Yes, as one JSON file, from Settings → Backup & Restore. |

---

## 2. What HomeTab stores on your device

All storage is local to the browser profile that runs HomeTab. Nothing is uploaded.

### 2.1 `localStorage` (settings)

HomeTab saves your settings under plain keys, for example:

- `shortcuts`, `aiTools`, `bookmarks`, `todos`
- `themeMode`, `accentColor`, `glassOpacity`
- `clockFormat`, `clockStyle`, `showSeconds`, `clockPosition`, `zenMode`
- `showShortcuts`, `showAiDock`, `showTodos`, `showBookmarks`
- `scratchpad`, `searchEngine`, `backgroundGradient`, `backgroundImage`

The Focus Timer keeps no key. It holds its state in page memory only, so a reload resets it to 25:00.

Each value is a JSON string. You can read or delete these keys in your browser DevTools at any time. Clearing the site data removes them.

### 2.2 IndexedDB (`HomeTabDB`)

One custom wallpaper image can be stored in the IndexedDB database `HomeTabDB`, object store `wallpapers`, under the key `current`.

- The image is uploaded by you and stays in your browser.
- Large images are resized to at most 1920×1080 and converted to JPEG before they are saved.
- Removing the wallpaper from Settings deletes the stored blob.

### 2.3 Local Doc Preview

The file viewer reads a file only when you drop it anywhere on the page, drop it in the viewer, pick it with the file picker, or paste a direct PDF or image link. All decoding happens in the page, with the browser File API and three bundled libraries.

| File type | How it is read |
| --- | --- |
| PDF | The browser shows the file through a temporary in-memory blob URL. |
| DOCX | `docx-preview` renders the document in the page. |
| XLSX, XLS, CSV | `xlsx` parses the workbook and HomeTab draws a table. |
| PPTX | `jszip` unpacks the archive and HomeTab shows the slide text. |
| Images, audio, video | The browser plays the file through the same blob URL. |
| Text, code, JSON | The page reads the text and shows it. |

Important points:

- No file is uploaded, stored or copied to another place. The file stays in browser memory.
- The blob URL is released when you close the viewer or open another file.
- A file you drop anywhere on the page opens the same viewer with that file. The page shows one overlay while you drag, and it reads no file until you let go.
- A direct PDF or image link is loaded by the browser from the site you typed. That site sees the request, as it would in any tab. HomeTab keeps no copy of the file and stores no link.
- No file name, file content or file size leaves the page.
- `docx-preview`, `xlsx` and `jszip` are bundled with the extension. They make no network request.

### 2.4 Your data stays yours

- HomeTab does not read your browsing history, your passwords or your form data.
- HomeTab does not send your bookmarks, to-do list or settings anywhere.
- A JSON backup is written to your Downloads folder only when you click **Export Backup**.

---

## 3. Chrome permissions

`public/manifest.json` requests two permissions. HomeTab asks for no host permission and runs no content script.

| Permission | Why HomeTab needs it |
| --- | --- |
| `bookmarks` | Shows your real Chrome bookmarks in the Bookmarks panel and updates the list when a bookmark changes. |
| `sessions` | Shows your recently closed tabs in the panel, so you can open one again. |

There is no `tabs` permission. HomeTab does not read your tab titles, tab addresses or your browsing history.

There are no other permissions. HomeTab does not request `history`, `cookies`, `downloads`, `webRequest`, `identity` or access to any web page.

If you do not want HomeTab to read a permission's data, remove the permission from `manifest.json` in your own build. The related widget then shows a short message or hides itself.

---

## 4. Optional third-party requests

HomeTab works with no network. These requests are the only ones it can make, and each one has a clear trigger.

| Service | When it is called | What is sent | Provider |
| --- | --- | --- | --- |
| Your search engine | You submit a search | Your search text | Google, Bing, DuckDuckGo or Brave, as you picked |
| A link you paste in the file viewer | You press **Preview** on a PDF or image link | A file request to the site you typed | The site you picked |
| Google favicon service | A site icon is shown | The site hostname only, as `https://www.google.com/s2/favicons?domain=<host>` | Google |
| Open-Meteo | The weather pill loads | A latitude and longitude, and a request for the current temperature and weather code | Open-Meteo |
| Google Fonts | The page loads | A request for the Google Sans Flex font file | Google |

Notes:

- The search engine receives the query only when you press Enter. HomeTab never types for you.
- The favicon request carries no cookie value from HomeTab and sets `referrerPolicy="no-referrer"`. Google can still see the hostname of the site whose icon is fetched, and your IP address.
- The weather pill asks for your location only after you click **Enable Weather**, or when you have already allowed location for the page. If you deny it, HomeTab uses a fixed default city. Coordinates go to Open-Meteo only; they are not stored on a HomeTab server, because there is none.
- The file viewer makes no request for a local file. Every local preview is decoded on your device. A link you paste is different: the browser loads it from the site you typed, and that site sees your IP address.
- These providers have their own privacy policies. HomeTab does not control them.

To stop all of these requests, block network access for the extension in your browser, or build HomeTab with the weather pill and the favicon service removed.

---

## 5. Removed features

Earlier builds had a music bar. It used a page content script and a service worker to read the media state of the playing tab. **Both scripts are removed.** HomeTab now asks for no page access, runs no code in other pages, and reads no media state.

---

## 6. Data sharing and sale

HomeTab does **not**:

- sell, rent or share personal data,
- use data for advertising, credit or lending,
- use data to decide eligibility for anything,
- transfer data to a data broker,
- run analytics, crash reporting or A/B tests.

HomeTab has no company server that could receive your data.

---

## 7. Chrome Web Store disclosure

HomeTab's use of the Chrome permissions is limited to the single purpose of the extension: **show a customizable new-tab dashboard with a local file viewer**.

- Bookmark and session data is displayed in the extension only. It is not transmitted.
- The extension does not collect or transmit personal or sensitive user data.
- No human reads your data, because no data leaves your device.

---

## 8. Children

HomeTab is a general-purpose browser tool. It is not directed at children, and it collects no personal information from anyone.

---

## 9. Your control over your data

- **See it:** open DevTools → Application → Local Storage and IndexedDB.
- **Export it:** Settings → Backup & Restore → **Export Backup** writes `hometab-backup.json`.
- **Delete a part:** remove a shortcut, an AI tool, a to-do task or the wallpaper in Settings.
- **Delete all of it:** remove the extension, or clear the site data for the extension in Chrome.
- **Stop the network requests:** disconnect from the network, or block the hosts listed in section 4.

No request to a HomeTab team is needed, and none is possible, because the team holds no copy of your data.

---

## 10. Changes to this policy

If a HomeTab change adds a new permission or a new network request, this file is updated in the same pull request, and the "Last updated" date changes. The file history in the repository is the record of every change.

---

## 11. Contact

Open an issue in the HomeTab repository for a privacy question or a correction to this policy.
