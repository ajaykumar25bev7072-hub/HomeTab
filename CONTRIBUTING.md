# Contributing to HomeTab

Thanks for helping. This guide covers setup, the checks, and the review flow. Read [`AGENTS.md`](AGENTS.md) first: it holds the design and code rules that every change must follow.

---

## 1. Before you start

- Use Node.js 20 or newer and npm.
- Use Chrome to test the extension build.
- Read `AGENTS.md` section 6 (Material You rules) and section 7 (link safety). Most review comments are about those two sections.

---

## 2. Local setup

```bash
git clone https://github.com/YOUR_USERNAME/HomeTab.git
cd HomeTab/hometab
npm install
npm run dev
```

Open <http://localhost:5173>. The dev server reloads the page when you save a file.

Two limits of the dev server:

- `chrome.bookmarks` and `chrome.sessions` do not exist on a normal page. The Bookmarks panel falls back to the saved list and says so.
- The file viewer works in both modes. Test a PDF, a DOCX, an XLSX and a text file after you change it.

To test as a real extension, see section 5.

---

## 3. Project layout

```text
HomeTab/
├── AGENTS.md           # Rules for people and AI agents
├── PRIVACY.md          # Chrome Web Store privacy policy
├── CONTRIBUTING.md     # This file
├── README.md           # Project overview
└── hometab/            # The application
    ├── public/         # manifest.json and favicon
    └── src/            # React source
```

Put the app change in `hometab/src/`. Put a document change at the repository root.

---

## 4. The verification gate

Run this from `hometab/` before you ask for a review:

```bash
npm run lint && npm run build; echo "EXIT=$?"
```

- Both commands must pass and the exit code must be `0`.
- `npm run build` writes `hometab/dist`. A build warning about chunk size is known and not a failure.
- Do not add an `eslint-disable` comment, disable a rule, or remove a check to pass the gate. Fix the cause.

A pull request with a failing gate is not reviewed.

---

## 5. Test the extension build

```bash
cd hometab
npm run build
```

1. Open `chrome://extensions/`.
2. Turn on **Developer mode**.
3. Click **Load unpacked** and select the `hometab/dist` folder.
4. Open a new tab.
5. After a code change, run `npm run build` again and click the reload button on the extension card.

---

## 6. Make a change

1. Branch from `main`: `git checkout -b feature/short-name`.
2. Keep the change small and focused. One feature or one fix per pull request.
3. Match the existing style:
   - one component per `.jsx` file, with a default export,
   - helpers in `src/utils/` or `src/constants/`, not in a component file,
   - `--md-*` tokens for color, `.m3-glass` for surfaces, `rounded-[28px]` for cards, `rounded-full` for pills,
   - `sanitizeLinkUrl` for every link.
4. Store a setting with `useLocalStorage`. Do not call `localStorage` from a component.
5. Add a keyboard `Escape` close path for a new panel, and return a cleanup from every effect that adds a listener or a timer.
6. Check both the light and the dark theme.
7. Update the docs in the same pull request when you:
   - add or change a stored key,
   - add a Chrome permission,
   - add a network request,
   - add a widget.

   `AGENTS.md` section 5.3 lists the keys. `PRIVACY.md` sections 3 and 4 list the permissions and the requests.

---

## 7. Commit messages

Write one short subject line in the imperative mood, then a body that says why.

```text
Add Quick Apps 3x3 launcher

The header had only Bookmarks and Settings, so common Google apps took a
bookmark each. The new popover keeps nine apps one click away.
```

- Keep the subject under 72 characters.
- Do not mix a refactor with a feature in one commit.

---

## 8. Pull request checklist

Copy this list into your pull request and tick each line.

```markdown
- [ ] `npm run lint && npm run build` exits 0
- [ ] No files outside the scope of this change
- [ ] Colors use `--md-*` tokens, surfaces use `.m3-glass`
- [ ] Cards use `rounded-[28px]`, pills use `rounded-full`
- [ ] Site icons use `FaviconBadge`
- [ ] Every link passes through `sanitizeLinkUrl`
- [ ] No `window.prompt()`, `alert()` or `confirm()`
- [ ] Light and dark theme both checked
- [ ] Effects clean up their listeners, timers and blob URLs
- [ ] Docs updated if a key, permission or request changed
```

In the description, say what you saw when you tested. A screenshot helps for a visual change.

---

## 9. Review flow

1. A maintainer reads the pull request against `AGENTS.md`.
2. The maintainer runs the gate on a clean checkout.
3. You get a comment or an approval. Address a comment in a new commit; do not force-push over the review history.
4. A maintainer merges. Do not merge your own pull request.

---

## 10. Bugs and ideas

Open an issue with:

- what you did,
- what you expected,
- what happened,
- your Chrome version, and whether you used `npm run dev` or the unpacked `dist/` build.

For a security or privacy problem, say so in the issue title so it is handled first.
