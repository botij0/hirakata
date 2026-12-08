import type { Game } from './game';

export const xpPerHit = 10;

export const boards = [
  { id: 'classic', name: 'Classic dojo', price: 0 },
  { id: 'onigiri', name: 'Onigiri picnic', price: 50 },
  { id: 'koi', name: 'Koi pond', price: 150 },
  { id: 'lantern', name: 'Lantern lane', price: 300 },
] as const;

export type Board = (typeof boards)[number];
export type BoardId = Board['id'];
export interface BoardCollection {
  equipped: BoardId;
  purchases: Partial<Record<Exclude<BoardId, 'classic'>, number>>;
}

export function starterBoards(): BoardCollection {
  return { equipped: 'classic', purchases: {} };
}

export function ownsBoard(collection: BoardCollection, id: BoardId): boolean {
  return id === 'classic' || collection.purchases[id] !== undefined;
}

export function earnedXp(stats: Game['stats']): number {
  return stats.correct * xpPerHit;
}

export function availableXp({ stats, boards }: Pick<Game, 'stats' | 'boards'>): number {
  const spent = Object.values(boards.purchases).reduce((sum, paid) => sum + paid, 0);
  return earnedXp(stats) - spent;
}

export function equipBoard(game: Game, board: Board): Game {
  if (game.boards.equipped === board.id) return game;
  let purchases = game.boards.purchases;
  if (!ownsBoard(game.boards, board.id)) {
    if (availableXp(game) < board.price) return game;
    purchases = { ...purchases, [board.id]: board.price };
  }
  return { ...game, boards: { equipped: board.id, purchases } };
}
