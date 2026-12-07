// Basic gojūon in modern dictionary order. Spaces mark unused chart cells.
const rows = [
  ['a i u e o', 'あいうえお', 'アイウエオ'],
  ['ka ki ku ke ko', 'かきくけこ', 'カキクケコ'],
  ['sa shi su se so', 'さしすせそ', 'サシスセソ'],
  ['ta chi tsu te to', 'たちつてと', 'タチツテト'],
  ['na ni nu ne no', 'なにぬねの', 'ナニヌネノ'],
  ['ha hi fu he ho', 'はひふへほ', 'ハヒフヘホ'],
  ['ma mi mu me mo', 'まみむめも', 'マミムメモ'],
  ['ya - yu - yo', 'や ゆ よ', 'ヤ ユ ヨ'],
  ['ra ri ru re ro', 'らりるれろ', 'ラリルレロ'],
  ['wa - - - wo', 'わ   を', 'ワ   ヲ'],
  ['n - - - -', 'ん    ', 'ン    '],
];

export const scripts = ['hiragana', 'katakana'] as const;
export type Script = (typeof scripts)[number];

export const deckIds = [...scripts, 'mixed'] as const;
export type Deck = (typeof deckIds)[number];

export type Kana = { romaji: string } & Record<Script, string>;

export const chart = rows.map(([readings, hira, kata]) => readings.split(' ').map((romaji, i) =>
  romaji === '-' ? null : { romaji, hiragana: hira[i], katakana: kata[i] }
));
export const kana = chart.flat().filter(item => item !== null);
export const bySound = new Map(kana.map(item => [item.romaji, item]));
export const decks = {
  hiragana: { name: 'Hiragana', symbol: 'あ', count: 46 },
  katakana: { name: 'Katakana', symbol: 'ア', count: 46 },
  mixed: { name: 'Mixed', symbol: 'あア', count: 92 },
} satisfies Record<Deck, { name: string; symbol: string; count: number }>;

export function getGlyph(card: { romaji: string; script: Script }): string {
  const item = bySound.get(card.romaji);
  if (!item) throw new Error(`Unknown kana sound: ${card.romaji}`);
  return item[card.script];
}
