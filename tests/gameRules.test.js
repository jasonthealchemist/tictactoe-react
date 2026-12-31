import test from 'node:test';
import assert from 'node:assert/strict';
import { boardFromMoves, evaluate } from '../src/utils/gameRules.js';
import { dateSave } from '../src/utils/dateSave.js';

for (const symbol of ['X', 'O']) {
  test(symbol + ' wins on each row, column and diagonal', () => {
    for (const line of ['012', '345', '678', '036', '147', '258', '048', '246']) {
      const moves = [...line].map((cell) => ({ location: Number(cell), symbol }));
      const result = evaluate(boardFromMoves(moves));
      assert.equal(result.winner, symbol);
      assert.equal(result.line.join(''), line);
    }
  });
}

test('empty, in progress, draw and final move win', () => {
  assert.equal(evaluate(boardFromMoves([])), null);
  assert.equal(evaluate(['X', 'O', '', '', '', '', '', '', '']), null);
  assert.deepEqual(evaluate([...'XOXXOOOXX']), { winner: null, line: null });
  assert.equal(evaluate([...'XOOOXXXOX']).winner, 'X');
});

test('date format matches the move contract', () => {
  assert.match(dateSave(), /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/);
});
