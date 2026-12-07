# Kana Arcade

Practice the 46 basic hiragana and 46 basic katakana. Choose a deck and a question batch, match each character to its romaji, and replay missed characters. All kana gives you ten questions. A smaller batch covers each of its characters once per selected script. The kana chart shows both scripts side by side for each sound.

## Run locally

Use Node.js 22.13+ on the 22.x release line, or Node.js 24+.

```sh
npm install
npm run dev
```

Open the local URL printed by Vite. Run `npm run build` to type-check and create a production build, then `npm run preview` to serve it.

Run `npm run lint` for ESLint or `npm run typecheck` to check TypeScript on its own.

## Controls

Click an answer or press **1–4**. Correct answers advance automatically. After a miss or skip, press **Enter** or use the continue button when you're ready. The speaker button toggles game sounds. Each correct answer earns 10 XP. Practice rounds and progress are saved in the current browser.

## App structure

Vite serves the React app. `src/App.tsx` owns the saved game and defines the React Router routes. The screens live in `src/pages/` and share the arcade layout and icons in `src/components/`. Round generation and scoring live in `src/game.ts`. Browser storage lives in `src/gameStorage.ts`.

The app uses hash routes (`#/practice`, `#/chart`, and `#/progress`) so direct links work on static hosting.
