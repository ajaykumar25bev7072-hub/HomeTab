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
- `searchEngine`, `backgroundGradient`, `backgroundImage`, `musicBarPosition`

Each value is a JSON string. You can read or delete these keys in your browser DevTools at any time. Clearing the site data removes them.

### 2.2 IndexedDB (`HomeTabDB`)

One custom wallpaper image can be stored in the IndexedDB database `HomeTabDB`, object store `wallpapers`, under the key `current`.

- The image is uploaded by you and stays in your browser.
- Large images are resized to at most 1920×1080 and converted to JPEG before they are saved.
- Removing the wallpaper from Settings deletes the stored blob.

### 2.3 In-browser file previews

HomeTab reads a file only when you choose it:

- a wallpaper image for the uploader, and
- a HomeTab JSON backup for the restore step.

The file is read in the page with the browser File API. It is never sent over the network. Image previews use an in-memory blob URL, and HomeTab releases that URL when the preview ends.

### 2.4 Your data stays yours

- HomeTab does not read your browsing history, your passwords or your form data.
- HomeTab does not send your bookmarks, to-do list or settings anywhere.
- A JSON backup is written to your Downloads folder only when you click **Export Backup**.

---

## 3. Chrome permissions

`hometab/public/manifest.json` requests four items. Each one has a single, visible purpose.

| Permission | Why HomeTab needs it |
| --- | --- |
| `bookmarks` | Shows your real Chrome bookmarks in the Bookmarks panel and updates the list when a bookmark changes. |
| `sessions` | Shows your recently closed tabs in the panel, so you can open one again. |
| `tabs` | Reads the title, artwork and playback state of the music tab, so the music bar can show what is playing and send play, pause, next and previous commands. |
| Host permission `<all_urls>` | Lets the music content script run on the page whose media is playing, and lets the new-tab page load its own static files. |

There are no other permissions. HomeTab does not request `history`, `cookies`, `downloads`, `webRequest` or `identity`.

If you do not want HomeTab to read a permission's data, remove the permission from `manifest.json` in your own build. The related widget then shows a short message or hides itself.

---

## 4. Optional third-party requests

HomeTab works with no network. These requests are the only ones it can make, and each one has a clear trigger.

| Service | When it is called | What is sent | Provider |
| --- | --- | --- | --- |
| Your search engine | You submit a search | Your search text | Google, Bing, DuckDuckGo or Brave, as you picked |
| Google favicon service | A site icon is shown | The site hostname only, as `https://www.google.com/s2/favicons?domain=<host>` | Google |
| Open-Meteo | The weather pill loads | A latitude and longitude, and a request for the current temperature and weather code | Open-Meteo |
| Google Fonts | The page loads | A request for the Google Sans Flex font file | Google |

Notes:

- The search engine receives the query only when you press Enter. HomeTab never types for you.
- The favicon request carries no cookie value from HomeTab and sets `referrerPolicy="no-referrer"`. Google can still see the hostname of the site whose icon is fetched, and your IP address.
- The weather pill asks for your location only after you click **Enable Weather**, or when you have already allowed location for the page. If you deny it, HomeTab uses a fixed default city. Coordinates go to Open-Meteo only; they are not stored on a HomeTab server, because there is none.
- These providers have their own privacy policies. HomeTab does not control them.

To stop all of these requests, block network access for the extension in your browser, or build HomeTab with the weather pill and the favicon service removed.

---

## 5. Data sharing and sale

HomeTab does **not**:

- sell, rent or share personal data,
- use data for advertising, credit or lending,
- use data to decide eligibility for anything,
- transfer data to a data broker,
- run analytics, crash reporting or A/B tests.

HomeTab has no company server that could receive your data.

---

## 6. Chrome Web Store disclosure

HomeTab's use of the Chrome permissions is limited to the single purpose of the extension: **show a customizable new-tab dashboard**.

- Bookmark and session data is displayed in the extension only. It is not transmitted.
- The extension does not collect or transmit personal or sensitive user data.
- No human reads your data, because no data leaves your device.

---

## 7. Children

HomeTab is a general-purpose browser tool. It is not directed at children, and it collects no personal information from anyone.

---

## 8. Your control over your data

- **See it:** open DevTools → Application → Local Storage and IndexedDB.
- **Export it:** Settings → Backup & Restore → **Export Backup** writes `hometab-backup.json`.
- **Delete a part:** remove a shortcut, an AI tool, a to-do task or the wallpaper in Settings.
- **Delete all of it:** remove the extension, or clear the site data for the extension in Chrome.
- **Stop the network requests:** disconnect from the network, or block the hosts listed in section 4.

No request to a HomeTab team is needed, and none is possible, because the team holds no copy of your data.

---

## 9. Changes to this policy

If a HomeTab change adds a new permission or a new network request, this file is updated in the same pull request, and the "Last updated" date changes. The file history in the repository is the record of every change.

---

## 10. Contact

Open an issue in the HomeTab repository for a privacy question or a correction to this policy.
