export const scripts = ['hiragana', 'katakana'] as const;
export type Script = (typeof scripts)[number];

export const deckIds = [...scripts, 'mixed'] as const;
export type Deck = (typeof deckIds)[number];

const deckIdSet = new Set<unknown>(deckIds);

export function isDeck(value: unknown): value is Deck {
  return deckIdSet.has(value);
}

export interface Kana {
  id: string;
  romaji: string;
  katakana: string;
  hiragana?: string;
  alternate?: string;
}

function sharedKana(id: string, hiragana: string, katakana: string): Kana {
  if (id === 'di') return { id, romaji: 'ji', hiragana, katakana, alternate: 'di' };
  if (id === 'du') return { id, romaji: 'zu', hiragana, katakana, alternate: 'du' };
  return { id, romaji: id, hiragana, katakana };
}

function makeGroup<Id extends string>(id: Id, name: string, label: string, chart: readonly (readonly (Kana | null)[])[]) {
  const items = chart.flat().filter((item): item is Kana => item !== null);
  return {
    id,
    name,
    label,
    chart,
    kana: items,
    romajiList: items.map(item => item.romaji).join(', '),
  };
}

// Basic gojūon in modern dictionary order. Spaces mark unused chart cells.
function rowGroup<Id extends string>(
  id: Id,
  name: string,
  label: string,
  ...rows: [readings: string, hiragana: string, katakana: string][]
) {
  const chart = rows.map(([readings, hira, kata]) =>
    readings.split(' ').map((romaji, i) => (romaji === '-' ? null : sharedKana(romaji, hira[i], kata[i]))),
  );
  return makeGroup(id, name, label, chart);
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
    sharedKana(prefix + vowel, hira + 'ゃゅょ'[index], kata + 'ャュョ'[index]),
  );
}

const combos = [
  makeGroup('yoon-basic', 'Yōon with basic kana', 'Yōon', [
    comboRow('ky', 'き', 'キ'), comboRow('sh', 'し', 'シ'), comboRow('ch', 'ち', 'チ'),
    comboRow('ny', 'に', 'ニ'), comboRow('hy', 'ひ', 'ヒ'), comboRow('my', 'み', 'ミ'),
    comboRow('ry', 'り', 'リ'),
  ]),
  makeGroup('yoon-voiced', 'Yōon with marked kana', 'Marked', [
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
] as const;

const loanwordKana: Kana[] = loanwordPairs.map(([romaji, katakana]) => ({
  id: `loan-${romaji}`,
  romaji,
  katakana,
}));

const loanwords = [
  makeGroup('loanwords', 'Katakana loanword sounds', 'Loans', Array.from(
    { length: Math.ceil(loanwordKana.length / 5) },
    (_, index) => loanwordKana.slice(index * 5, index * 5 + 5),
  )),
] as const;

function makeSection<
  Id extends string,
  Groups extends readonly { id: string; chart: readonly (readonly (Kana | null)[])[] }[],
>(id: Id, name: string, columns: 3 | 5, sectionGroups: Groups) {
  return {
    id,
    name,
    columns,
    groups: sectionGroups,
    cells: sectionGroups.flatMap(group => group.chart.flat()),
  };
}

export const kanaSections = [
  makeSection('basic', 'Basic kana', 5, basic),
  makeSection('voiced', 'Dakuten and handakuten', 5, voiced),
  makeSection('yoon', 'Yōon combinations', 3, combos),
  makeSection('loanwords', 'Katakana loanword sounds', 5, loanwords),
] as const;

export type Group = (typeof kanaSections)[number]['groups'][number]['id'];
export type GroupSelection = readonly [Group, ...Group[]];

export const basicGroups: GroupSelection = [basic[0].id, ...basic.slice(1).map(group => group.id)];
export const basicGroupSet = new Set<Group>(basicGroups);
export const allGroups: GroupSelection = [
  ...basicGroups,
  ...voiced.map(group => group.id),
  ...combos.map(group => group.id),
  ...loanwords.map(group => group.id),
];

const allGroupSet = new Set<unknown>(allGroups);
const hiraganaGroups: readonly Group[] = allGroups.filter(group => group !== 'loanwords');

export const groups = [...basic, ...voiced, ...combos, ...loanwords];
export const kana = groups.flatMap(group => group.kana);

export function isGroup(value: unknown): value is Group {
  return allGroupSet.has(value);
}

export function groupsForDeck(deck: Deck): readonly Group[] {
  return deck === 'hiragana' ? hiraganaGroups : allGroups;
}

export function normalizeGroups(deck: Deck, selection: readonly Group[]): GroupSelection | null {
  const selected = new Set(selection);
  const [first, ...rest] = groupsForDeck(deck).filter(group => selected.has(group));
  return first === undefined ? null : [first, ...rest];
}

export function selectedKana(selection: readonly Group[]): Kana[] {
  const selected = new Set(selection);
  return groups.flatMap(group => (selected.has(group.id) ? group.kana : []));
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
