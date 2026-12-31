export const WIN_LINES = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
];

export function evaluate(board) {
  for (const line of WIN_LINES) {
    if (board[line[0]] && line.every((index) => board[index] === board[line[0]])) {
      return { winner: board[line[0]], line };
    }
  }
  return board.every(Boolean) ? { winner: null, line: null } : null;
}

export function boardFromMoves(moves) {
  const board = Array(9).fill('');
  for (const move of moves)
    if (move.location >= 0 && move.location < 9) board[move.location] = move.symbol;
  return board;
}
