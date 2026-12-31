import Button from '../../components/ui/Button.jsx';

export default function JoinRoomForm({ code, setCode, busy, onSubmit }) {
  return (
    <form
      className="join"
      onSubmit={(event) => {
        event.preventDefault();
        onSubmit('join');
      }}
    >
      <input
        value={code}
        aria-label="Room code"
        autoComplete="off"
        maxLength={8}
        placeholder="CODE"
        disabled={busy}
        onChange={(event) => setCode(event.target.value.trim().toUpperCase())}
      />
      <Button variant="alt" disabled={busy}>
        JOIN
      </Button>
      <Button type="button" variant="alt" disabled={busy} onClick={() => onSubmit('watch')}>
        WATCH
      </Button>
    </form>
  );
}
