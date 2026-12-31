import { useEffect, useState } from 'react';
import Dialog from '../../components/ui/Dialog.jsx';
import Button from '../../components/ui/Button.jsx';

export default function ResultDialog({
  winner,
  symbol,
  watch,
  waiting,
  busy,
  onAgain,
  onQuit,
  message,
}) {
  const [visible, setVisible] = useState(waiting);
  useEffect(() => {
    const timer = setTimeout(() => setVisible(true), winner ? 1350 : 900);
    return () => clearTimeout(timer);
  }, [winner]);
  if (!visible) return null;

  let title = 'DRAW!';
  if (winner) title = winner === symbol ? 'YOU WIN!' : 'YOU LOST';
  if (watch && winner) title = winner + ' WINS';
  if (waiting) title = 'WAITING…';

  return (
    <Dialog
      title={title}
      actions={
        <>
          {!watch && !waiting && (
            <Button disabled={busy} onClick={onAgain}>
              PLAY AGAIN
            </Button>
          )}
          <Button disabled={busy} variant="alt" onClick={onQuit}>
            {watch ? 'STOP WATCHING' : 'QUIT'}
          </Button>
        </>
      }
    >
      {waiting ? (
        <p>The next round starts when your opponent presses PLAY AGAIN too.</p>
      ) : (
        <p>
          {winner
            ? 'Three ' + winner + ' in a row.'
            : 'The board is full and nobody got three in a row.'}
        </p>
      )}
      {watch && <p>Waiting to see if the players go again…</p>}
      {message && <p role="alert">{message}</p>}
    </Dialog>
  );
}
