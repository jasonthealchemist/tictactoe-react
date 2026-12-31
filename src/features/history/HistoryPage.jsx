import { useEffect, useState } from 'react';
import Button from '../../components/ui/Button.jsx';
import Message from '../../components/feedback/Message.jsx';
import { getAllGames, getGame } from '../../api/gamesApi.js';
import { getPlayerGames } from '../../api/playersApi.js';
import { getPlayers } from '../../api/playersApi.js';
import HistoryGamesTable from './HistoryGamesTable.jsx';
import ReplayPanel from './ReplayPanel.jsx';

function getRoomIndex() {
  try { return JSON.parse(localStorage.getItem('tictactoe.rooms') || '{}'); }
  catch { return {}; }
}

function groupGamesByRoom(games) {
  const roomIndex = getRoomIndex();
  const groups = new Map();
  games.forEach(game => {
    const room = roomIndex[game.gameid] || 'NO ROOM';
    if (!groups.has(room)) groups.set(room, []);
    groups.get(room).push({ ...game, room });
  });
  return [...groups].map(([room, rows]) => ({
    room,
    games: rows,
    playerX: rows.find(game => game.playerX)?.playerX || '—',
    playerO: rows.find(game => game.playerO)?.playerO || '—'
  }));
}

export default function HistoryPage({ playerid, playerName, message, setMessage, onBack }) {
  const [mode, setMode] = useState('player');
  const [players, setPlayers] = useState([]);
  const [selectedPlayer, setSelectedPlayer] = useState(playerid);
  const [games, setGames] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [selectedRoom, setSelectedRoom] = useState(null);
  const [selectedGame, setSelectedGame] = useState(null);
  const [moves, setMoves] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let active = true;
    async function loadHistory() {
      setLoading(true);
      setMessage('');
      try {
        if (mode === 'player') {
          const [allPlayers, playerGames] = await Promise.all([getPlayers(), getPlayerGames(selectedPlayer)]);
          const options = [...allPlayers];
          if (!options.some(player => player.playerid === playerid)) options.unshift({ playerid, name: playerName || playerid });
          if (active) { setPlayers(options); setGames(playerGames); }
        } else {
          const allGames = await getAllGames();
          if (active) { setRooms(groupGamesByRoom(allGames)); setSelectedRoom(null); }
        }
      } catch (error) {
        if (active) { setMessage(error.message); setGames([]); setRooms([]); }
      } finally { if (active) setLoading(false); }
    }
    loadHistory();
    return () => { active = false; };
  }, [mode, selectedPlayer, playerid, playerName, setMessage]);

  async function openGame(gameid) {
    try { setMoves(await getGame(gameid)); setSelectedGame(gameid); }
    catch (error) { setMessage(error.message); }
  }
  function changeMode(nextMode) {
    setSelectedGame(null);
    setSelectedRoom(null);
    setMode(nextMode);
  }

  const currentRoom = rooms.find(room => room.room === selectedRoom);
  const roomGames = currentRoom?.games || [];
  const selectedRow = [...games, ...roomGames].find(game => game.gameid === selectedGame);

  return <section id="view-history" className="view history">
    <h2 className="sub">{selectedGame ? 'GAME MOVES' : selectedRoom ? selectedRoom : mode === 'room' ? 'MATCH HISTORY' : 'YOUR GAMES'}</h2>
    {!selectedGame && <div className="mode-row">
      <Button variant={mode === 'player' ? '' : 'alt'} onClick={() => changeMode('player')}>BY PLAYER</Button>
      <Button variant={mode === 'room' ? '' : 'alt'} onClick={() => changeMode('room')}>BY ROOM</Button>
    </div>}
    {!selectedGame && mode === 'player' && <label className="mode-row">PLAYER
      <select className="player-select" value={selectedPlayer} onChange={event => setSelectedPlayer(event.target.value)}>
        {players.map(player => <option key={player.playerid} value={player.playerid}>{player.name || player.playerid}</option>)}
      </select>
    </label>}
    {loading && <Message role="status">Loading history…</Message>}
    {!loading && !selectedGame && mode === 'player' && <>
      <p className="history-summary">PLAYED {games.length}</p>
      {games.length ? <HistoryGamesTable games={games} onSelect={openGame} /> : <Message>No games yet.</Message>}
    </>}
    {!loading && !selectedGame && mode === 'room' && !selectedRoom && <>
      <p className="history-summary">{rooms.length} ROOMS - {rooms.reduce((count, room) => count + room.games.length, 0)} GAMES PLAYED</p>
      {rooms.length ? <div className="table-wrap"><table className="history-table rooms"><thead><tr><th>ROOM</th><th>GAMES</th><th>X PLAYER</th><th>O PLAYER</th><th></th></tr></thead><tbody>
        {rooms.map(room => <tr key={room.room}><td>{room.room}</td><td>{room.games.length}</td><td>{room.playerX}</td><td>{room.playerO}</td><td><Button variant="alt" size="mini" onClick={() => setSelectedRoom(room.room)}>VIEW ROOM</Button></td></tr>)}
      </tbody></table></div> : <Message>No games yet.</Message>}
    </>}
    {!loading && !selectedGame && mode === 'room' && selectedRoom && <>
      <p className="history-summary">{selectedRoom} - {roomGames.length} GAMES PLAYED</p>
      <HistoryGamesTable games={roomGames} onSelect={openGame} showRoom={false} />
      <Button variant="alt" onClick={() => setSelectedRoom(null)}>BACK TO ROOMS</Button>
    </>}
    {selectedGame && <ReplayPanel moves={moves} heading={`GAME ${selectedRow?.gameNumber || selectedGame.slice(0, 8)}${selectedRow?.room ? ` - ${selectedRow.room}` : ''}`} onBack={() => setSelectedGame(null)} />}
    <Message>{message}</Message>
    <Button variant="alt" onClick={onBack}>HOME</Button>
  </section>;
}
