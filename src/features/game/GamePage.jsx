import Board from '../../components/game/Board.jsx';
import Button from '../../components/ui/Button.jsx';
import Message from '../../components/feedback/Message.jsx';

function Scoreboard({ symbol, role, scores }) {
  return <div className={`scoreboard ${role === 'spectator' ? 'watch' : ''}`} aria-label="Game score">
    <div className="who mX">{role === 'spectator' ? 'PLAYER 1: X' : symbol === 'X' ? 'YOU: X' : 'OPPONENT: X'}<small>WINS {symbol === 'X' ? scores.you : scores.opp}</small></div>
    <div className="mid">DRAWS <b>{scores.draws}</b></div>
    <div className="who mO right">{role === 'spectator' ? 'PLAYER 2: O' : symbol === 'O' ? 'YOU: O' : 'OPPONENT: O'}<small>WINS {symbol === 'O' ? scores.you : scores.opp}</small></div>
  </div>;
}

export default function GamePage({ store }) {
  const { room, role, symbol, board, result, turn, scores, saving, message, rematchWaiting,
    playMove, playAgain, copyRoomCode, setQuitConfirm } = store;
  const status = result ? result.winner ? `${result.winner} WINS!` : 'DRAW!'
    : role === 'spectator' ? `${turn} TO MOVE` : turn === symbol ? 'YOUR TURN' : 'OPPONENT’S TURN';
  return <section id="view-game" className="view">
    <div className="hud"><div className="room">ROOM <b>{room?.roomid}</b><Button variant="alt" size="mini" onClick={copyRoomCode}>COPY</Button></div><Button size="mini" onClick={() => setQuitConfirm(true)}>{role === 'spectator' ? 'STOP WATCHING' : 'QUIT'}</Button></div>
    <Scoreboard symbol={symbol} role={role} scores={scores} />
    <Board board={board} turn={turn} winningLine={result?.line} locked={saving || role === 'spectator' || !!result || turn !== symbol} onPlay={playMove} />
    <p className={`turn m${turn}`} role="status" aria-live="polite">{status}</p>
    <Message>{message}</Message>
    {result && <section className="result-panel" aria-live="polite">
      <h2>{result.winner ? role === 'spectator' ? `${result.winner} WINS` : result.winner === symbol ? 'YOU WIN!' : 'YOU LOST' : 'DRAW!'}</h2>
      <p>{result.winner ? `Three ${result.winner} in a row.` : 'The board is full and nobody got three in a row.'}</p>
      {role === 'player' && <Button onClick={playAgain} disabled={rematchWaiting}>{rematchWaiting ? 'WAITING FOR OPPONENT…' : 'PLAY AGAIN'}</Button>}
      {role === 'spectator' && <p>Waiting to see if the players go again…</p>}
    </section>}
  </section>;
}
