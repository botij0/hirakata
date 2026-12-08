# Kana Arcade

Practice basic hiragana and katakana, voiced kana with dakuten, P sounds with handakuten, and yōon combinations. The katakana deck also includes loanword sounds. Choose a deck and enable the kana groups you want to practice. Practice as long as you like. Ten correct guesses in a row add one kana to each prompt, up to ten kana. A miss or skip drops you one level and resets your streak. The kana chart shows the available spellings for each reading.

## Run locally

Use Node.js 22.13+ on the 22.x release line, or Node.js 24+.

```sh
npm install
npm run dev
```

Open the local URL printed by Vite. Run `npm run build` to type-check and create a production build, then `npm run preview` to serve it.

Run `npm run lint` for ESLint or `npm run typecheck` to check TypeScript on its own.

## Controls

In Multiple choice, click an answer or press its number. In Type answer, enter the romaji in order, with or without spaces, and press **Enter** or **Check answer**. Correct answers advance automatically. After a miss or skip, press **Enter** or use the continue button when you're ready. The speaker button toggles game sounds. Each correct answer earns 10 XP. Practice sessions and progress are saved in the current browser.

## Spending XP

The arcade shop sells practice boards for XP. Buying a board equips it immediately. You can switch between boards you own for free. The header shows your available XP and Progress shows your lifetime earnings.

## App structure

Vite serves the React app. `src/App.tsx` defines the React Router routes. The screens live in `src/pages/` and share the arcade layout and icons in `src/components/`. Prompt generation and scoring live in `src/game.ts`, purchases in `src/shop.ts`, and the saved game in `src/gameStorage.ts`.

The app uses hash routes (`#/practice`, `#/chart`, `#/progress`, and `#/shop`) so direct links work on static hosting.

## Kana references

- [Japan Fact Sheet kana charts](https://web-japan.org/factsheet/ch/pdf/ch19_language.pdf#page=5)
- [Agency for Cultural Affairs loanword kana tables](https://www.bunka.go.jp/kokugo_nihongo/sisaku/joho/joho/kijun/naikaku/gairai/honbun01.html)
