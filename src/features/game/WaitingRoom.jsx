import Dialog from '../../components/ui/Dialog.jsx';
import Button from '../../components/ui/Button.jsx';

export default function WaitingRoom({ code, onCancel, onCopy, message, busy }) {
  return (
    <Dialog
      title="LOBBY"
      actions={
        <>
          <Button variant="alt" onClick={onCopy}>
            COPY CODE
          </Button>
          <Button disabled={busy} onClick={onCancel}>
            CANCEL
          </Button>
        </>
      }
    >
      <p className="code">{code}</p>
      <p>Waiting for another player to join…</p>
      {message && <p role="status">{message}</p>}
    </Dialog>
  );
}
