export default function Scoreboard({ symbol, watch, scores }) {
  const left = watch ? 'X' : symbol;
  const right = left === 'X' ? 'O' : 'X';
  return (
    <div className={watch ? 'scoreboard watch' : 'scoreboard'} aria-label="Scoreboard">
      <div className={'who m' + left}>
        {watch ? 'PLAYER 1' : 'YOU'}: {left}
        <small>
          WINS <b>{scores.you}</b>
        </small>
      </div>
      <div className="mid">
        DRAWS <b>{scores.draws}</b>
      </div>
      <div className={'who right m' + right}>
        {watch ? 'PLAYER 2' : 'OPPONENT'}: {right}
        <small>
          WINS <b>{scores.opponent}</b>
        </small>
      </div>
    </div>
  );
}
