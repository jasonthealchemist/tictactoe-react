import { useState } from 'react';
import Button from '../../components/ui/Button.jsx';
import Message from '../../components/feedback/Message.jsx';
import GamesTable, { RoomsTable } from './GamesTable.jsx';
import PlayerPicker from './PlayerPicker.jsx';
import ReplayPanel from './ReplayPanel.jsx';
import useHistory, { groupRooms } from './useHistory.js';

export default function HistoryPage({ player, onBack }) {
  const [selected, setSelected] = useState(player.playerid);
  const [room, setRoom] = useState(null);
  const [game, setGame] = useState(null);
  const { players, profile, games, loading, error } = useHistory(selected);
  const rooms = selected ? [] : groupRooms(games);
  const mine = profile?.playerid === player.playerid;
  const rows = room ? room.games : games;

  function choose(id) {
    setRoom(null);
    setSelected(id);
  }

  function list() {
    if (loading) return <p role="status">Loading history…</p>;
    if (error) return <Message>{error}</Message>;
    if (selected && !profile && players.length) return null;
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
      </>
    );
  }

  return (
    <section className="view history">
      {game ? (
        <ReplayPanel game={game} playerid={selected} mine={mine} />
      ) : (
        <>
          <h2 className="sub">
            {mine
              ? 'YOUR GAMES'
              : profile
                ? profile.name.toUpperCase() + '’S GAMES'
                : 'MATCH HISTORY'}
          </h2>
          <div className="history-filters">
            <div className="mode-row">
              <Button
                variant={selected ? '' : 'alt'}
                onClick={() => choose(selected || player.playerid)}
              >
                BY PLAYER
              </Button>
              <Button variant={selected ? 'alt' : ''} onClick={() => choose(null)}>
                BY ROOM
              </Button>
            </div>
            {selected && players.length > 0 && (
              <PlayerPicker
                players={players}
                profile={profile}
                myId={player.playerid}
                onChange={choose}
              />
            )}
          </div>
          {list()}
        </>
      )}
      <div className="history-actions">
        {game && (
          <Button variant="alt" onClick={() => setGame(null)}>
            BACK TO GAMES
          </Button>
        )}
        {!game && room && (
          <Button variant="alt" onClick={() => setRoom(null)}>
            BACK TO ROOMS
          </Button>
        )}
        <Button variant="alt" onClick={onBack}>
          HOME
        </Button>
      </div>
    </section>
  );
}
