/** 3×3 sliding puzzle. `board[cell]` is the tile number; 8 is the empty cell. */
export const EMPTY = 8;

export const neighbours = (cell: number) => {
  const x = cell % 3, y = Math.floor(cell / 3);
  return [x > 0 && cell - 1, x < 2 && cell + 1, y > 0 && cell - 3, y < 2 && cell + 3]
    .filter((n): n is number => n !== false);
};

export function slide(board: number[], cell: number): number[] {
  const gap = board.indexOf(EMPTY);
  if (!neighbours(gap).includes(cell)) return board;
  const next = [...board];
  [next[gap], next[cell]] = [next[cell], next[gap]];
  return next;
}

export const solved = (board: number[]) => board.every((tile, cell) => tile === cell);

/** Shuffles with legal moves only, so it is always solvable, and short enough for a waiting room. */
export function shuffled(moves = 14, random = Math.random): number[] {
  let board = [0, 1, 2, 3, 4, 5, 6, 7, 8];
  let previous = -1;
  for (let i = 0; i < moves || solved(board); i++) {
    const gap = board.indexOf(EMPTY);
    const options = neighbours(gap).filter((c) => c !== previous);
    board = slide(board, options[Math.floor(random() * options.length)]);
    previous = gap;
  }
  return board;
}
