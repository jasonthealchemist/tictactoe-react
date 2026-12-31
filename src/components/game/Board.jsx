import PixelMark from './PixelMark.jsx';

export default function Board({ board, turn, winningLine, locked, onPlay }) {
  return <div className="frame"><div className="board-frame"><div className={`board ${locked ? 'locked' : ''}`} data-turn={turn || ''}>
    {board.map((mark, index) => <button key={index} type="button" className={`cell ${mark ? 'taken' : ''} ${index % 3 === 2 ? 'last-col' : ''} ${index > 5 ? 'last-row' : ''} ${winningLine?.includes(index) ? 'win' : ''}`} disabled={locked || !!mark} aria-label={`Cell ${index + 1}${mark ? `, ${mark}` : ''}`} onClick={() => onPlay(index)}>
      {!mark && !locked && turn && <PixelMark mark={turn} className={`ghost ${turn}`} />}{mark && <PixelMark mark={mark} />}
    </button>)}
  </div></div></div>;
}
