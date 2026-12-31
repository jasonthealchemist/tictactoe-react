import { useState, useEffect } from 'react';
import Button from '../../components/ui/Button.jsx';
import Message from '../../components/feedback/Message.jsx';
import PixelMark from '../../components/game/PixelMark.jsx';
import { REPLAY_DELAY } from '../../config/index.js';
import { boardFromMoves, evaluate } from '../../utils/gameRules.js';
import MovesTable from './MovesTable.jsx';
import { useMoves } from './useHistory.js';

function Outcome({ moves, playerid, mine }) {
  const result = evaluate(boardFromMoves(moves));
  if (!result) {
    const next = moves.length % 2 ? 'O' : 'X';
    const name = moves.find((move) => move.symbol === next)?.playerName || 'Player ' + next;
    return (
      <p className="outcome outcome-playing">
        INCOMPLETE — NEXT TURN: {name} ({next})
      </p>
    );
  }
  if (!result.winner) return <p className="outcome outcome-draw">DRAW</p>;
  const winner = moves.find((move) => move.symbol === result.winner);
  const won = winner.playerid === playerid;
  let text = winner.playerName + ' (' + winner.symbol + ') WON';
  if (mine) text = won ? 'YOU WIN!' : 'YOU LOST';
  else if (playerid) {
    const player = moves.find((move) => move.playerid === playerid);
    text = (player?.playerName || 'Player') + (won ? ' WON' : ' LOST');
  }
  return (
    <p className={playerid && !won ? 'outcome outcome-loss' : 'outcome outcome-win'}>{text}</p>
  );
}

function Replay({ moves }) {
  const [count, setCount] = useState(0);
  const playing = count > 0 && count < moves.length;
  useEffect(() => {
    if (!playing) return;
    const timer = setTimeout(() => setCount(count + 1), REPLAY_DELAY);
    return () => clearTimeout(timer);
  }, [playing, count]);
  const board = boardFromMoves(moves.slice(0, count));
  const line = evaluate(board)?.line;
  return (
    <div className="replay-box">
      <div className="replay-grid" aria-label="Replay board">
        {board.map((mark, index) => (
          <div key={index} className={line?.includes(index) ? 'replay-cell win' : 'replay-cell'}>
            {mark && <PixelMark mark={mark} />}
          </div>
        ))}
      </div>
      <Button variant="alt" disabled={playing} onClick={() => setCount(1)}>
        {playing ? 'REPLAYING…' : 'REPLAY'}
      </Button>
    </div>
  );
}

export default function ReplayPanel({ game, playerid, mine, onBack }) {
  const { moves, error } = useMoves(game.gameid);
  return (
    <div className="moves-box">
      <h2 className="sub">
        GAME {game.gameNumber} · {game.room}
      </h2>
      {error && <Message>{error}</Message>}
      {!moves && !error && <p role="status">Loading moves…</p>}
      {moves && (
        <>
          <Outcome moves={moves} playerid={playerid} mine={mine} />
          <MovesTable moves={moves} />
          <Replay moves={moves} />
        </>
      )}
      <Button variant="alt" onClick={onBack}>
        BACK TO GAMES
      </Button>
    </div>
  );
}
