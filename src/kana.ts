export const scripts = ['hiragana', 'katakana'] as const;
export type Script = (typeof scripts)[number];

export const deckIds = [...scripts, 'mixed'] as const;
export type Deck = (typeof deckIds)[number];

export type Kana = { romaji: string } & Record<Script, string>;

// Basic gojūon in modern dictionary order. Spaces mark unused chart cells.
function rowBatch(name: string, ...rows: [readings: string, hiragana: string, katakana: string][]) {
  const chart = rows.map(([readings, hira, kata]) => readings.split(' ').map((romaji, i) =>
    romaji === '-' ? null : { romaji, hiragana: hira[i], katakana: kata[i] }
  ));
  return { name, chart, kana: chart.flat().filter(item => item !== null) };
}

const rowBatches = {
  vowels: rowBatch('Vowels', ['a i u e o', 'あいうえお', 'アイウエオ']),
  k: rowBatch('K row', ['ka ki ku ke ko', 'かきくけこ', 'カキクケコ']),
  s: rowBatch('S row', ['sa shi su se so', 'さしすせそ', 'サシスセソ']),
  t: rowBatch('T row', ['ta chi tsu te to', 'たちつてと', 'タチツテト']),
  n: rowBatch('N row', ['na ni nu ne no', 'なにぬねの', 'ナニヌネノ']),
  h: rowBatch('H row', ['ha hi fu he ho', 'はひふへほ', 'ハヒフヘホ']),
  m: rowBatch('M row', ['ma mi mu me mo', 'まみむめも', 'マミムメモ']),
  y: rowBatch('Y row', ['ya - yu - yo', 'や ゆ よ', 'ヤ ユ ヨ']),
  r: rowBatch('R row', ['ra ri ru re ro', 'らりるれろ', 'ラリルレロ']),
  w: rowBatch('W row and N', ['wa - - - wo', 'わ   を', 'ワ   ヲ'], ['n - - - -', 'ん    ', 'ン    ']),
};

export const chart = Object.values(rowBatches).flatMap(batch => batch.chart);
export const kana = chart.flat().filter(item => item !== null);
export const batches = { all: { name: 'All kana', kana }, ...rowBatches };
export type Batch = keyof typeof batches;

export function isBatch(value: unknown): value is Batch {
  return typeof value === 'string' && Object.hasOwn(batches, value);
}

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
