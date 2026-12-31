import { useState } from 'react';
import Button from '../../components/ui/Button.jsx';
import Message from '../../components/feedback/Message.jsx';
import GamesTable, { RoomsTable } from './GamesTable.jsx';
import ReplayPanel from './ReplayPanel.jsx';
import useHistory, { groupRooms } from './useHistory.js';

export default function HistoryPage({ player, onBack }) {
  const [selected, setSelected] = useState(player.playerid);
  const [room, setRoom] = useState(null);
  const [game, setGame] = useState(null);
  const { players, games, loading, error, playerError } = useHistory(selected);
  const rooms = selected ? [] : groupRooms(games);
  const mine = selected === player.playerid;
  const others = players
    .filter((p) => p.playerid !== player.playerid)
    .sort((a, b) => (a.name || a.playerid).localeCompare(b.name || b.playerid));
  const name = others.find((p) => p.playerid === selected)?.name;
  const rows = room ? room.games : games;

  function choose(id) {
    setRoom(null);
    setSelected(id);
  }

  function list() {
    if (loading) return <p role="status">Loading history…</p>;
    if (error) return <Message>{error}</Message>;
    if (!games.length) return <p>No games yet.</p>;
    if (!selected && !room)
      return (
        <>
          <p className="history-summary">
            {rooms.length} ROOMS · {games.length} GAMES PLAYED
          </p>
          <RoomsTable rooms={rooms} onSelect={setRoom} />
        </>
      );
    return (
      <>
        <p className="history-summary">
          {room ? room.room + ' · ' : ''}PLAYED {rows.length}
        </p>
        <GamesTable key={selected || room.room} games={rows} onSelect={setGame} />
        {room && (
          <Button variant="alt" onClick={() => setRoom(null)}>
            BACK TO ROOMS
          </Button>
        )}
      </>
    );
  }

  return (
    <section className="view history">
      {game ? (
        <ReplayPanel game={game} playerid={selected} mine={mine} onBack={() => setGame(null)} />
      ) : (
        <>
          <h2 className="sub">
            {name ? name.toUpperCase() + '’S GAMES' : mine ? 'YOUR GAMES' : 'MATCH HISTORY'}
          </h2>
          <div className="mode-row">
            <Button variant={selected ? '' : 'alt'} onClick={() => choose(player.playerid)}>
              BY PLAYER
            </Button>
            <Button variant={selected ? 'alt' : ''} onClick={() => choose(null)}>
              BY ROOM
            </Button>
          </div>
          {selected && (
            <label className="mode-row">
              PLAYER
              <select
                aria-label="Player"
                className="player-select"
                value={selected}
                onChange={(event) => choose(event.target.value)}
              >
                <option value={player.playerid}>{player.name || 'You'}</option>
                {others.map((p) => (
                  <option key={p.playerid} value={p.playerid}>
                    {p.name || p.playerid}
                  </option>
                ))}
              </select>
            </label>
          )}
          {selected && playerError && playerError !== error && <Message>{playerError}</Message>}
          {list()}
        </>
      )}
      <Button variant="alt" onClick={onBack}>
        HOME
      </Button>
    </section>
  );
}
