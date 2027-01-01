import { useState } from 'react';
import Button from '../../components/ui/Button.jsx';
import Message from '../../components/feedback/Message.jsx';
import JoinRoomForm from './JoinRoomForm.jsx';
import LiveRooms from './LiveRooms.jsx';
import useLiveRooms from './useLiveRooms.js';
import useLobby from './useLobby.js';

function ResumeGame({ offers, busy, submit }) {
  const [index, setIndex] = useState(0);
  const saved = offers[index] || offers[0];
  return (
    <aside className="resume">
      <h2 className="sub">YOUR GAME IS WAITING</h2>
      <div className="resume-list">
        <Button disabled={busy} onClick={() => submit('resume', { saved })}>
          {saved.active.watch ? 'KEEP WATCHING' : 'RECONNECT'} {saved.active.code}
        </Button>
        {offers.length > 1 && (
          <Button
            variant="alt"
            aria-label="Next saved game"
            disabled={busy}
            onClick={() => setIndex((index + 1) % offers.length)}
          >
            ›
          </Button>
        )}
      </div>
    </aside>
  );
}

export default function LobbyPage({ session, onChange }) {
  const { name, setName, code, setCode, offers, busy, message, submit } = useLobby(
    session,
    onChange,
  );
  const dirty = name.trim() !== session.player.name;
  const { rooms, error } = useLiveRooms();

  return (
    <section className="view landing">
      <h2 className="sub">HOW TO PLAY</h2>
      <ol className="howto">
        <li>
          Press <b>CREATE ROOM</b> and share the code, or enter a code and press <b>JOIN</b>.
        </li>
        <li>
          Two players take turns. <b>X</b> goes first.
        </li>
        <li>
          Line up <b>three Xs or Os</b> to win!
        </li>
        <li>
          Press <b>WATCH</b> with a code to spectate.
        </li>
      </ol>
      {offers.length > 0 && <ResumeGame offers={offers} busy={busy} submit={submit} />}
      <form
        className="player-name-row"
        onSubmit={(event) => {
          event.preventDefault();
          if (dirty && name.trim()) submit('save');
        }}
      >
        <input
          maxLength={50}
          autoComplete="off"
          placeholder="YOUR NAME"
          aria-label="Your player name"
          value={name}
          disabled={busy}
          onChange={(event) => setName(event.target.value)}
        />
        <div className="player-name-actions">
          <Button variant="alt" disabled={busy || !dirty || !name.trim()}>
            SAVE
          </Button>
          <Button
            type="button"
            variant="alt"
            disabled={busy || !dirty}
            onClick={() => setName(session.player.name)}
          >
            CANCEL
          </Button>
        </div>
      </form>
      <Button id="btn-create" disabled={busy} onClick={() => submit('create')}>
        CREATE ROOM
      </Button>
      <JoinRoomForm code={code} setCode={setCode} busy={busy} onSubmit={submit} />
      <LiveRooms rooms={rooms} busy={busy} onSubmit={submit} />
      <a id="btn-history" className="btn alt" href="#history" inert={busy}>
        History
      </a>
      <Message>{message || error}</Message>
    </section>
  );
}
