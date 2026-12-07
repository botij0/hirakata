# Kana Arcade

Practice the 46 basic hiragana and 46 basic katakana in ten-question rounds. Choose a deck, match each character to its romaji, and replay missed characters. The kana chart shows both scripts side by side for each sound.

## Run locally

Use Node.js 22.12 or later.

```sh
npm install
npm run dev
```

Open the local URL printed by Vite. Run `npm run build` for a production build and `npm run preview` to serve it.

## Controls

Click an answer or press **1–4**. Press **Enter** after answering to advance. The speaker button toggles game sounds. Each correct answer earns 10 XP. Practice rounds and progress are saved in the current browser.

## App structure

Vite serves the React app. `src/App.jsx` owns the saved game and navigation. The screens live in `src/pages/` and share the arcade layout and icons in `src/components/`. Round generation, scoring, and browser storage live in `src/game.js`.
