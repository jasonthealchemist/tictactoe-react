import PixelMark from '../../components/game/PixelMark.jsx';

export default function Board({ board, turn, winningLine, locked, onPlay, onLocked }) {
  return (
    <div className="frame">
      <div className="board-frame">
        <div className={locked ? 'board locked' : 'board'} data-turn={turn}>
          {board.map((mark, index) => {
            const classes = ['cell'];
            if (mark) classes.push('taken');
            if (winningLine?.includes(index)) classes.push('win');
            return (
              <button
                key={index}
                type="button"
                className={classes.join(' ')}
                disabled={locked || !!mark}
                aria-label={`Cell ${index + 1}${mark ? ', ' + mark : ''}`}
                onPointerDown={() => {
                  if (locked || mark) onLocked(index);
                }}
                onClick={() => onPlay(index)}
              >
                {mark && <PixelMark mark={mark} />}
                {!mark && !locked && <PixelMark mark={turn} className={'ghost ' + turn} />}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
