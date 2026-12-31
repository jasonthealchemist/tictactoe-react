import { useEffect, useState } from 'react';
import PixelMark from '../../components/game/PixelMark.jsx';
import Button from '../../components/ui/Button.jsx';
import { boardFromMoves } from '../../utils/gameRules.js';

export default function ReplayPanel({ moves, heading, onBack }) {
  const [count, setCount] = useState(0);
  useEffect(() => {
    if (count >= moves.length) return undefined;
    const timer = setTimeout(() => setCount(current => Math.min(moves.length, current + 1)), 600);
    return () => clearTimeout(timer);
  }, [count, moves.length]);
  const board = boardFromMoves(moves.slice(0, count));

  return <div className="moves-box">
    <h2 className="sub">{heading}</h2>
    <p className="history-summary">{moves.length} MOVES</p>
    <div className="replay-box"><div className="replay-grid">{board.map((mark, index) => <div key={index} className={`replay-cell ${index % 3 === 2 ? 'last-col' : ''} ${index > 5 ? 'last-row' : ''}`}>{mark && <PixelMark mark={mark} />}</div>)}</div>
      <Button variant="alt" onClick={() => setCount(0)}>REPLAY</Button></div>
    <div className="table-wrap"><table className="history-table"><thead><tr><th>PLAYER</th><th>MARK</th><th>CELL</th><th>DATE</th></tr></thead><tbody>
      {moves.map((move, index) => <tr key={`${move.datesave}-${index}`}><td>{move.playerName || move.playerid}</td><td>{move.symbol}</td><td>{move.location + 1}</td><td>{move.datesave}</td></tr>)}
    </tbody></table></div>
    <Button variant="alt" onClick={onBack}>BACK TO GAMES</Button>
  </div>;
}
