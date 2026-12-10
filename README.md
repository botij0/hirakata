<div align="center">

<img src="public/favicon.svg" alt="" width="72" height="72" />

# HiraKata

**An endless, pixel-art arcade for learning hiragana and katakana.**

Climb from one kana to ten, earn XP, and spend it on new practice boards.

[![React 19](https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react&logoColor=white)](https://react.dev)
[![TypeScript strict](https://img.shields.io/badge/TypeScript-strict-3178C6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![Vite 8](https://img.shields.io/badge/Vite-8-646CFF?style=flat-square&logo=vite&logoColor=white)](https://vite.dev)
[![React Router 7](https://img.shields.io/badge/React_Router-7-CA4245?style=flat-square&logo=reactrouter&logoColor=white)](https://reactrouter.com)
[![ESLint](https://img.shields.io/badge/ESLint-0_warnings-4B32C3?style=flat-square&logo=eslint&logoColor=white)](eslint.config.mjs)
[![Node](https://img.shields.io/badge/Node-22.13%2B_%7C_24%2B-5FA04E?style=flat-square&logo=nodedotjs&logoColor=white)](#getting-started)

<img src="public/assets/arcade-dusk.webp" alt="Pixel-art banner of a lucky cat in front of a Japanese street at dusk" width="100%" />

[Features](#features) · [Screenshots](#screenshots) · [How to play](#how-to-play) · [Getting started](#getting-started) · [Project structure](#project-structure)

</div>

---

<p align="center">
  <img src="docs/screenshots/practice-light.webp" alt="Practice page in light mode, showing a three-kana prompt at level 3 with four reading choices and the kana group selector" width="100%" />
</p>

## Features

| Feature                      | What it does                                                                                                           |
| ---------------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| ♾️ **Endless practice**      | Every 10 correct guesses in a row adds another kana to the prompt, up to 10 at once. A miss drops you one level.       |
| ⌨️ **Two answer modes**      | Pick the matching reading from four choices, or type the romaji yourself.                                              |
| 🎛️ **Kana groups**           | Turn rows like Vowels, K, or the yōon combinations on and off. **Select all** and **Deselect all** are one click away. |
| 📚 **Full kana set**         | 104 hiragana and 137 katakana, including dakuten, handakuten, yōon, and 33 katakana loanword sounds.                   |
| 🔎 **Kana chart**            | Search every character by kana or romaji, side by side in both scripts.                                                |
| 🪙 **XP shop**               | Spend XP on collectible practice boards and switch between the ones you own at no cost.                                |
| 🌗 **Light and dark themes** | Follows your system setting until you choose one. The toggle animates and respects reduced motion.                     |
| 💾 **Saved locally**         | Unfinished prompts, XP, and records stay in your browser. Two open tabs can't spend the same XP twice.                 |

## Screenshots

<table>
  <tr>
    <td width="50%"><img src="docs/screenshots/practice-dark.webp" alt="Practice page in dark mode with the Type answer mode active" /></td>
    <td width="50%"><img src="docs/screenshots/chart.webp" alt="Kana chart showing the basic hiragana rows with a search box" /></td>
  </tr>
  <tr>
    <td align="center"><sub><b>Type answer</b>, dark theme</sub></td>
    <td align="center"><sub><b>Kana chart</b> with search</sub></td>
  </tr>
  <tr>
    <td><img src="docs/screenshots/shop.webp" alt="Arcade shop with four practice boards: Classic dojo, Onigiri picnic, Koi pond, and Lantern lane" /></td>
    <td><img src="docs/screenshots/progress.webp" alt="Progress page with lifetime XP, best streak, best level, and kana practiced" /></td>
  </tr>
  <tr>
    <td align="center"><sub><b>Arcade shop</b></sub></td>
    <td align="center"><sub><b>Progress</b></sub></td>
  </tr>
</table>

<p align="center">
  <img src="docs/screenshots/mobile-dark.webp" alt="Practice page on a phone in dark mode" width="300" />
  <br />
  <sub>Works on phones too</sub>
</p>

## How to play

### The endless climb

```mermaid
flowchart LR
    A["Level n<br/>n kana per prompt"] -- "10 correct in a row" --> B["Level n + 1<br/>one more kana"]
    A -- "Miss or skip" --> C["Level n − 1<br/>streak resets"]
```

You start at level 1 with a single kana and can climb to level 10. A prompt at level 3 might be `もみふ`, and the answer is `mo mi fu`. A yōon pair like `きゃ` counts as one kana. A miss or skip drops you one level and resets your streak toward the next one.

### Controls

| Action                 | Multiple choice                                     | Type answer                                                          |
| ---------------------- | --------------------------------------------------- | -------------------------------------------------------------------- |
| Answer                 | Click a reading, or press <kbd>1</kbd>–<kbd>4</kbd> | Type the romaji, with or without spaces, then press <kbd>Enter</kbd> |
| After a correct answer | Advances on its own                                 | Advances on its own                                                  |
| After a miss or skip   | Press <kbd>Enter</kbd> or click **Next prompt**     | Press <kbd>Enter</kbd> or click **Next prompt**                      |
| Skip                   | **Skip** (counts as a miss)                         | **Skip** (counts as a miss)                                          |

The speaker button toggles sound effects. The sun/moon button switches themes.

### Kana coverage

| Group                                   | Hiragana | Katakana |
| --------------------------------------- | :------: | :------: |
| Basic (vowels through W + N)            |    ✓     |    ✓     |
| Dakuten (G, Z, D, B) and handakuten (P) |    ✓     |    ✓     |
| Yōon (きゃ, しゅ, ぎょ…)                |    ✓     |    ✓     |
| Loanword sounds (ティ, ファ, ヴァ…)     |          |    ✓     |
| **Total**                               | **104**  | **137**  |

The **Mixed** deck draws from both scripts. New players start with the basic groups enabled.

### XP and the shop

Each correct answer earns **10 XP**. Your available XP shows in the header. Click it to open the shop.

| Board          |  Price |
| -------------- | -----: |
| Classic dojo   |   Free |
| Onigiri picnic |  50 XP |
| Koi pond       | 150 XP |
| Lantern lane   | 300 XP |

Buying a board equips it right away. Spending XP doesn't lower your lifetime XP on the Progress page.

## Getting started

**Requirements:** Node.js 22.13+ on the 22.x line, or Node.js 24+.

```sh
git clone https://github.com/botij0/hirakata.git
cd hirakata
npm install
npm run dev
```

Open the local URL that Vite prints.

| Script              | What it does                                          |
| ------------------- | ----------------------------------------------------- |
| `npm run dev`       | Start the dev server with hot reload                  |
| `npm run build`     | Type-check, then create a production build in `dist/` |
| `npm run preview`   | Serve the production build locally                    |
| `npm run lint`      | Run ESLint, failing on any warning                    |
| `npm run typecheck` | Run `tsc --noEmit`                                    |

The app uses hash routes (`#/practice`, `#/chart`, `#/progress`, `#/shop`), so `dist/` works on any static host without rewrite rules.

### Docker

```sh
docker build -t hirakata .
docker run -d -p 9967:9967 hirakata
```

Then open <http://localhost:9967>. The image builds the app with Node, then serves `dist/` from an unprivileged nginx on port 9967 (about 85 MB). The settings live in `nginx.conf`.

## Project structure

```text
src/
├── App.tsx              # Routes and the saved game state
├── main.tsx             # Entry point
├── kana.ts              # Kana data, groups, and decks
├── game.ts              # Prompt generation, answer checking, levels
├── shop.ts              # Boards, prices, and XP balance
├── gameStorage.ts       # localStorage persistence, cross-tab sync, save migration
├── sound.ts             # Sound effects
├── components/          # Layout, icons, theme toggle, board frames
└── pages/               # Practice, Quiz, TypedAnswer, KanaChart, Progress, Shop
```

**Built with** React 19, TypeScript in strict mode, Vite, React Router, and ESLint with the React Hooks rules. The app has no backend. All state lives in the browser.

## References

- [Japan Fact Sheet kana charts](https://web-japan.org/factsheet/ch/pdf/ch19_language.pdf#page=5)
- [Agency for Cultural Affairs loanword kana tables](https://www.bunka.go.jp/kokugo_nihongo/sisaku/joho/joho/kijun/naikaku/gairai/honbun01.html)

## Credits

The kana typeface in `public/assets/kana.woff2` is licensed under the [SIL Open Font License 1.1](public/assets/kana-font-LICENSE.txt). The UI uses Bricolage Grotesque and DM Sans from [Fontsource](https://fontsource.org).
