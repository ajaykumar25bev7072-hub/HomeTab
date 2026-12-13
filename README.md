# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.

--------------



Here is a complete, professional, and up-to-date `README.md` for your project. It covers everything from the "What" to the "How to use it," incorporating all the premium features you've built (Material You, IndexedDB wallpapers, LinkModal, etc.).

You can copy and paste this directly into your `README.md` file on GitHub.

***

# 🏠 HomeTab

**A premium, privacy-first, Material You-inspired New Tab extension for Chrome.**

HomeTab replaces your default browser new tab page with a highly customizable, clutter-free dashboard. Built with a focus on aesthetics and performance, it features dynamic theming, local-first data storage, and a beautiful glassmorphic interface.

> **Philosophy:** More premium than Momentum, 100% free, and completely private. No accounts, no tracking, no bloat.

![HomeTab Preview](<img width="1919" height="967" alt="Screenshot 2026-12-12 220624" src="https://github.com/user-attachments/assets/fcd1e9e2-ddaa-44a8-8f0b-25c627e2ebd3" />

<img width="1919" height="971" alt="image" src="https://github.com/user-attachments/assets/4277831a-1414-4883-9f59-883511b8b313" />
<img width="1919" height="968" alt="image" src="https://github.com/user-attachments/assets/d837a1b3-424b-496b-8ac0-1ba0aa0eeac7" />

) 

---

## ✨ Features

### 🎨 Material You Design System
*   **Authentic M3 Styling:** Uses official Material Design 3 shape tokens and color roles.
*   **Google Sans Flex:** The official variable font for a premium, native feel.
*   **Light & Dark Mode:** Fully animated theme toggle with comprehensive contrast support.
*   **Dynamic Accents:** Native hex color picker to customize the entire UI instantly.

### 🖼️ Advanced Backgrounds
*   **IndexedDB Wallpaper Upload:** Drag-and-drop high-res images. Stored locally using IndexedDB to bypass the 5MB `localStorage` limit.
*   **Smart Compression:** Images are automatically resized and optimized via HTML5 Canvas before saving.
*   **URL Support:** Alternatively, paste any direct image URL.

### 🕐 Smart Clock & Widgets
*   **Draggable Clock:** Digital (M3 tonal style) or Analog (smooth SVG sweep).
*   **Customizable Display:** Toggle 12/24h format and optional seconds pill.
*   **To-Do List:** Persistent task manager with custom animated checkboxes.
*   **Bookmarks Manager:** Quick-access panel to save and organize your favorite links.

### 🔍 Productivity & Search
*   **Smart Search Bar:** Auto-detects URLs vs. search queries. Supports Google, Bing, DuckDuckGo, and Brave.
*   **AI Tools Integration:** Built-in speed dial (FAB) and search-bar dropdown for quick access to ChatGPT, Claude, Gemini, etc.
*   **LinkModal Editor:** Beautiful, glassmorphic modal for adding/editing shortcuts and AI tools (no more ugly browser prompts).

### 🔒 Privacy & Performance
*   **100% Local:** All settings, tasks, and wallpapers are stored in your browser.
*   **Zero Tracking:** No analytics, no external API calls (except favicon lookup).
*   **Blazing Fast:** Built with Vite and React 18 for instant load times.

---

## 🛠️ Tech Stack

*   **Framework:** React 18
*   **Build Tool:** Vite
*   **Styling:** Tailwind CSS + Custom M3 CSS Variables
*   **Animations:** Framer Motion
*   **Icons:** Lucide React
*   **Storage:** `localStorage` (settings) + `IndexedDB` (wallpapers)

---

## 🚀 Installation & Usage

Since this is a Chrome Extension, you need to load it as an "Unpacked Extension."

### 1. Prerequisites
Make sure you have [Node.js](https://nodejs.org/) installed on your machine.

### 2. Clone and Install
```bash
git clone https://github.com/YOUR_USERNAME/HomeTab.git
cd HomeTab/hometab
npm install
```

### 3. Build for Production
You must build the project to generate the `dist` folder that Chrome requires.
```bash
npm run build
```

### 4. Load in Chrome
1.  Open Chrome and navigate to `chrome://extensions/`.
2.  Enable **Developer mode** using the toggle in the top-right corner.
3.  Click the **"Load unpacked"** button in the top-left.
4.  Select the `dist` folder from your project directory.
5.  **HomeTab is now your new tab page!** (You may need to open a new tab to see it).

---

## 💻 Development

If you want to contribute or tweak the design:

```bash
# Start the local development server (Vite)
npm run dev

# Lint the code
npm run lint

# Build for production
npm run build
```

*Note: When developing, you can view the UI at `http://localhost:5173`, but to test extension-specific features (like setting it as the actual new tab), you must run `npm run build` and reload the unpacked extension in Chrome.*

---

## 📂 Project Structure

```text
hometab/
├── public/                 # Static assets & manifest.json
├── src/
│   ├── components/         # React components (Clock, SearchBar, Widgets, etc.)
│   ├── hooks/              # Custom hooks (useLocalStorage)
│   ├── utils/              # Helpers (IndexedDB wrapper, image processing, glass logic)
│   ├── constants/          # Default data (links, gradients)
│   ├── App.jsx             # Main application logic
│   └── index.css           # Global styles & M3 design tokens
└── vite.config.js          # Vite configuration
```

---

## 🤝 Contributing

Contributions are welcome! If you have a feature request or find a bug, please open an issue or submit a pull request.

1.  Fork the repository.
2.  Create your feature branch (`git checkout -b feature/AmazingFeature`).
3.  Commit your changes (`git commit -m 'Add some AmazingFeature'`).
4.  Push to the branch (`git push origin feature/AmazingFeature`).
5.  Open a Pull Request.


---

**Made by Ajay**

# HomeTab

A Chrome extension to make your new tab page minimal, functional, and customizable.


