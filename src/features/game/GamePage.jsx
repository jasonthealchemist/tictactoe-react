import { useEffect, useState } from 'react';
import Button from '../../components/ui/Button.jsx';
import Dialog from '../../components/ui/Dialog.jsx';
import Message from '../../components/feedback/Message.jsx';
import Toast from '../../components/feedback/Toast.jsx';
import useGameRealtime from '../../hooks/useGameRealtime.js';
import WaitingRoom from './WaitingRoom.jsx';
import Board from './Board.jsx';
import Scoreboard from './Scoreboard.jsx';
import ResultDialog from './ResultDialog.jsx';
import useGame from './useGame.js';

export default function GamePage({ session, onHome }) {
  const { active, player } = session;
  const { snapshot, error, closed, refresh } = useGameRealtime(active.roomid);
  const [notice, setNotice] = useState('');

  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(''), 1800);
    return () => clearTimeout(timer);
  }, [notice]);

  async function copy() {
    try {
      await navigator.clipboard.writeText(active.code);
      setNotice('Room code copied');
    } catch {
      setNotice('Select the code and copy it');
    }
  }

  if (!snapshot)
    return (
      <section className="view landing">
        <h2 className="sub">{closed ? 'GAME ENDED' : 'CONNECTING…'}</h2>
        <Message>{error}</Message>
        {error && !closed && <Button onClick={refresh}>TRY AGAIN</Button>}
        <Button variant="alt" onClick={onHome}>
          HOME
        </Button>
      </section>
    );

  return (
    <>
      <Match
        {...snapshot}
        player={player}
        watch={active.watch}
        closed={closed}
        error={error}
        refresh={refresh}
        onHome={onHome}
        copy={copy}
        notice={notice}
        onNotice={setNotice}
      />
      {snapshot.room.gameid && <Toast message={notice} />}
    </>
  );
}

function Match({
  room,
  moves,
  player,
  watch,
  closed,
  error,
  refresh,
  onHome,
  copy,
  notice,
  onNotice,
}) {
  const [previousGame, setPreviousGame] = useState(room.gameid);
  useEffect(() => {
    if (previousGame && room.gameid !== previousGame && watch) onNotice('A new round started');
    if (room.gameid !== previousGame) setPreviousGame(room.gameid);
  }, [previousGame, room.gameid, watch, onNotice]);

  const game = useGame({ room, moves, player, watch, refresh, onHome });
  const { board, turn, symbol, result, scores, busy, quit, left } = game;
  const message = game.message || error;
  const stop = watch ? 'STOP WATCHING' : 'QUIT';

  if ((closed && !busy) || left) {
    let title = left ? 'YOU QUIT' : 'OPPONENT LEFT';
    if (watch || !room.gameid) title = 'GAME ENDED';
    return (
      <Dialog title={title} actions={<Button onClick={onHome}>BACK TO HOME</Button>}>
        <p>
          {left
            ? 'You left the game.'
            : error || (watch ? 'The players left the game.' : 'The other player left.')}
        </p>
        {!watch && room.gameid && (
          <p className="final-score">
            FINAL SCORE
            <br />
            YOU {scores.you} - {scores.opponent} OPP
            <br />
            DRAWS {scores.draws}
          </p>
        )}
      </Dialog>
    );
  }

  if (!room.gameid)
    return (
      <WaitingRoom
        code={room.code}
        onCopy={copy}
        busy={busy}
        message={notice || message}
        onCancel={game.leave}
      />
    );

  function explainLock(index) {
    if (result || busy) return;
    if (watch) onNotice('You are watching this game');
    else if (turn !== symbol) onNotice('Wait for your opponent’s move');
    else if (board[index]) onNotice('That square is taken');
  }

  let status = turn === symbol ? 'Your turn' : 'Opponent’s turn';
  if (watch) status = turn + '’s turn';
  status += ' [' + turn + ']';
  if (result) status = result.winner ? result.winner + ' wins!' : 'It’s a draw';

  return (
    <section id="view-game" className="view">
      <div className="hud">
        <div className="room">
          ROOM <b>{room.code}</b>
          <Button size="mini" onClick={copy}>
            COPY
          </Button>
        </div>
        <Button size="mini" disabled={busy} onClick={() => game.setQuit(true)}>
          {stop}
        </Button>
      </div>
      <Scoreboard symbol={symbol} watch={watch} scores={scores} />
      <Board
        board={board}
        turn={turn}
        winningLine={result?.line}
        locked={busy || game.movePending || !!error || watch || !!result || turn !== symbol}
        onPlay={game.play}
        onLocked={explainLock}
      />
      <p className={'turn m' + (result?.winner || turn)} role="status">
        {status}
      </p>
      {message && !result && !quit && (
        <Message>
          {message}{' '}
          {error && (
            <Button size="mini" onClick={refresh}>
              RETRY
            </Button>
          )}
        </Message>
      )}

      {quit ? (
        <Dialog
          title="QUIT?"
          onCancel={() => game.setQuit(false)}
          actions={
            <>
              <Button disabled={busy} onClick={game.leave}>
                YES, QUIT
              </Button>
              <Button disabled={busy} variant="alt" onClick={() => game.setQuit(false)}>
                {watch ? 'KEEP WATCHING' : 'KEEP PLAYING'}
              </Button>
            </>
          }
        >
          <p>
            {watch ? 'You will stop watching this game.' : 'This ends the game for both players.'}
          </p>
          {message && <Message>{message}</Message>}
        </Dialog>
      ) : (
        result && (
          <ResultDialog
            key={room.gameid}
            winner={result.winner}
            symbol={symbol}
            watch={watch}
            waiting={!watch && room.readyPlayerId === player.playerid}
            busy={busy}
            onAgain={game.again}
            onQuit={() => game.setQuit(true)}
            message={message}
          />
        )
      )}
    </section>
  );
}
