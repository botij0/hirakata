export const scripts = ['hiragana', 'katakana'] as const;
export type Script = (typeof scripts)[number];

export const deckIds = [...scripts, 'mixed'] as const;
export type Deck = (typeof deckIds)[number];

export type Kana = { romaji: string } & Record<Script, string>;

// Basic gojūon in modern dictionary order. Spaces mark unused chart cells.
function rowGroup<Id extends string>(id: Id, name: string, label: string,
  ...rows: [readings: string, hiragana: string, katakana: string][]
) {
  const chart = rows.map(([readings, hira, kata]) => readings.split(' ').map((romaji, i) =>
    romaji === '-' ? null : { romaji, hiragana: hira[i], katakana: kata[i] }
  ));
  return { id, name, label, chart, kana: chart.flat().filter(item => item !== null) };
}

export const groups = [
  rowGroup('vowels', 'Vowels', 'Vowels', ['a i u e o', 'あいうえお', 'アイウエオ']),
  rowGroup('k', 'K row', 'K', ['ka ki ku ke ko', 'かきくけこ', 'カキクケコ']),
  rowGroup('s', 'S row', 'S', ['sa shi su se so', 'さしすせそ', 'サシスセソ']),
  rowGroup('t', 'T row', 'T', ['ta chi tsu te to', 'たちつてと', 'タチツテト']),
  rowGroup('n', 'N row', 'N', ['na ni nu ne no', 'なにぬねの', 'ナニヌネノ']),
  rowGroup('h', 'H row', 'H', ['ha hi fu he ho', 'はひふへほ', 'ハヒフヘホ']),
  rowGroup('m', 'M row', 'M', ['ma mi mu me mo', 'まみむめも', 'マミムメモ']),
  rowGroup('y', 'Y row', 'Y', ['ya - yu - yo', 'や ゆ よ', 'ヤ ユ ヨ']),
  rowGroup('r', 'R row', 'R', ['ra ri ru re ro', 'らりるれろ', 'ラリルレロ']),
  rowGroup('w', 'W row and N', 'W + N', ['wa - - - wo', 'わ   を', 'ワ   ヲ'], ['n - - - -', 'ん    ', 'ン    ']),
] as const;

export type Group = (typeof groups)[number]['id'];
export type GroupSelection = readonly [Group, ...Group[]];

export const allGroups: GroupSelection = [groups[0].id, ...groups.slice(1).map(group => group.id)];
export const chart = groups.flatMap(group => group.chart);
export const kana = chart.flat().filter(item => item !== null);

export function isGroup(value: unknown): value is Group {
  return allGroups.some(group => group === value);
}

export function selectedKana(selection: readonly Group[]): Kana[] {
  return groups.flatMap(group => selection.includes(group.id) ? group.kana : []);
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
