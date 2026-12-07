export const scripts = ['hiragana', 'katakana'] as const;
export type Script = (typeof scripts)[number];

export const deckIds = [...scripts, 'mixed'] as const;
export type Deck = (typeof deckIds)[number];

export type Kana = {
  id: string;
  romaji: string;
  katakana: string;
  hiragana?: string;
  alternate?: string;
};

function sharedKana(id: string, hiragana: string, katakana: string): Kana {
  if (id === 'di') return { id, romaji: 'ji', hiragana, katakana, alternate: 'di' };
  if (id === 'du') return { id, romaji: 'zu', hiragana, katakana, alternate: 'du' };
  return { id, romaji: id, hiragana, katakana };
}

// Basic gojūon in modern dictionary order. Spaces mark unused chart cells.
function rowGroup<Id extends string>(id: Id, name: string, label: string,
  ...rows: [readings: string, hiragana: string, katakana: string][]
) {
  const chart = rows.map(([readings, hira, kata]) => readings.split(' ').map((romaji, i) =>
    romaji === '-' ? null : sharedKana(romaji, hira[i], kata[i])
  ));
  return { id, name, label, chart, kana: chart.flat().filter(item => item !== null) };
}

const basic = [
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

const voiced = [
  rowGroup('g', 'G row', 'G', ['ga gi gu ge go', 'がぎぐげご', 'ガギグゲゴ']),
  rowGroup('z', 'Z row', 'Z', ['za ji zu ze zo', 'ざじずぜぞ', 'ザジズゼゾ']),
  rowGroup('d', 'D row', 'D', ['da di du de do', 'だぢづでど', 'ダヂヅデド']),
  rowGroup('b', 'B row', 'B', ['ba bi bu be bo', 'ばびぶべぼ', 'バビブベボ']),
  rowGroup('p', 'P row', 'P', ['pa pi pu pe po', 'ぱぴぷぺぽ', 'パピプペポ']),
] as const;

function comboRow(prefix: string, hira: string, kata: string): Kana[] {
  return ['a', 'u', 'o'].map((vowel, index) =>
    sharedKana(prefix + vowel, hira + 'ゃゅょ'[index], kata + 'ャュョ'[index])
  );
}

function comboGroup<Id extends string>(id: Id, name: string, label: string, chart: Kana[][]) {
  return { id, name, label, chart, kana: chart.flat() };
}

const combos = [
  comboGroup('yoon-basic', 'Yōon with basic kana', 'Yōon', [
    comboRow('ky', 'き', 'キ'), comboRow('sh', 'し', 'シ'), comboRow('ch', 'ち', 'チ'),
    comboRow('ny', 'に', 'ニ'), comboRow('hy', 'ひ', 'ヒ'), comboRow('my', 'み', 'ミ'),
    comboRow('ry', 'り', 'リ'),
  ]),
  comboGroup('yoon-voiced', 'Yōon with marked kana', 'Marked', [
    comboRow('gy', 'ぎ', 'ギ'), comboRow('j', 'じ', 'ジ'), comboRow('by', 'び', 'ビ'), comboRow('py', 'ぴ', 'ピ'),
  ]),
] as const;

const loanwordPairs = [
  ['she', 'シェ'], ['je', 'ジェ'], ['che', 'チェ'],
  ['tsa', 'ツァ'], ['tsi', 'ツィ'], ['tse', 'ツェ'], ['tso', 'ツォ'],
  ['ti', 'ティ'], ['di', 'ディ'], ['dyu', 'デュ'],
  ['fa', 'ファ'], ['fi', 'フィ'], ['fe', 'フェ'], ['fo', 'フォ'],
  ['ye', 'イェ'], ['wi', 'ウィ'], ['we', 'ウェ'], ['wo', 'ウォ'],
  ['tu', 'トゥ'], ['du', 'ドゥ'], ['tyu', 'テュ'], ['fyu', 'フュ'],
  ['vu', 'ヴ'], ['va', 'ヴァ'], ['vi', 'ヴィ'], ['ve', 'ヴェ'], ['vo', 'ヴォ'], ['vyu', 'ヴュ'],
  ['kwa', 'クァ'], ['kwi', 'クィ'], ['kwe', 'クェ'], ['kwo', 'クォ'], ['gwa', 'グァ'],
];

const loanwordKana: Kana[] = loanwordPairs.map(([romaji, katakana]) => ({
  id: `loan-${romaji}`, romaji, katakana,
}));
const loanwords = [
  comboGroup('loanwords', 'Katakana loanword sounds', 'Loans', Array.from(
    { length: Math.ceil(loanwordKana.length / 5) }, (_, index) => loanwordKana.slice(index * 5, index * 5 + 5),
  )),
] as const;

export const kanaSections = [
  { id: 'basic', name: 'Basic kana', columns: 5, groups: basic },
  { id: 'voiced', name: 'Dakuten and handakuten', columns: 5, groups: voiced },
  { id: 'yoon', name: 'Yōon combinations', columns: 3, groups: combos },
  { id: 'loanwords', name: 'Katakana loanword sounds', columns: 5, groups: loanwords },
] as const;
export type Group = (typeof kanaSections)[number]['groups'][number]['id'];
export type GroupSelection = readonly [Group, ...Group[]];

export const basicGroups: GroupSelection = [basic[0].id, ...basic.slice(1).map(group => group.id)];
export const allGroups: GroupSelection = [...basicGroups, ...voiced.map(group => group.id),
  ...combos.map(group => group.id), ...loanwords.map(group => group.id)];
export const groups = [...basic, ...voiced, ...combos, ...loanwords];
export const kana = groups.flatMap(group => group.kana);

export function isGroup(value: unknown): value is Group {
  return allGroups.some(group => group === value);
}

export function groupsForDeck(deck: Deck): readonly Group[] {
  return deck === 'hiragana' ? allGroups.filter(group => group !== 'loanwords') : allGroups;
}

export function selectedKana(selection: readonly Group[]): Kana[] {
  return groups.flatMap(group => selection.includes(group.id) ? group.kana : []);
}

export const byKanaId = new Map(kana.map(item => [item.id, item]));
const hiraganaCount = kana.filter(item => item.hiragana !== undefined).length;
export const decks = {
  hiragana: { name: 'Hiragana', symbol: 'あ', count: hiraganaCount },
  katakana: { name: 'Katakana', symbol: 'ア', count: kana.length },
  mixed: { name: 'Mixed', symbol: 'あア', count: hiraganaCount + kana.length },
} satisfies Record<Deck, { name: string; symbol: string; count: number }>;

export function getKana(id: string): Kana {
  const item = byKanaId.get(id);
  if (!item) throw new Error(`Unknown kana: ${id}`);
  return item;
}

export function getGlyph(card: { kanaId: string; script: Script }): string {
  const glyph = getKana(card.kanaId)[card.script];
  if (!glyph) throw new Error(`Kana ${card.kanaId} is unavailable in ${card.script}`);
  return glyph;
}
