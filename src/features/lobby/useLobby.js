import { useEffect, useState } from 'react';
import { createRoom, getRoom, joinRoom } from '../../api/roomsApi.js';
import { registerPlayer } from '../../api/playersApi.js';
import { resumeOffers } from '../../hooks/useSession.js';

export default function useLobby(session, onChange) {
  const [name, setName] = useState(session.player.name);
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [offers, setOffers] = useState(resumeOffers);

  useEffect(() => {
    function refresh() {
      setOffers(resumeOffers());
    }
    const timer = setInterval(refresh, 10000);
    window.addEventListener('storage', refresh);
    window.addEventListener('focus', refresh);
    return () => {
      clearInterval(timer);
      window.removeEventListener('storage', refresh);
      window.removeEventListener('focus', refresh);
    };
  }, []);

  async function submit(action, { saved, roomCode = code } = {}) {
    if (busy) return;
    setBusy(true);
    setMessage('');
    try {
      const key = roomCode.trim().toUpperCase();
      if (action === 'join')
        saved = offers.find((item) => !item.active.watch && item.active.code === key);
      if (saved) {
        await getRoom(saved.active.roomid);
        onChange(saved);
        return;
      }
      let room;
      if (action === 'join' || action === 'watch') {
        if (!key) throw new Error('Type the room code first.');
        if (!/^[0-9A-F]{8}$/.test(key)) {
          throw new Error('Use 8 characters from 0–9 and A–F for the room code.');
        }
        room = (await getRoom(key)).room;
        if (action === 'watch') {
          if (!room.gameid) throw new Error('This room is waiting for player 2.');
          onChange({ ...session, active: { roomid: room.roomid, code: room.code, watch: true } });
          return;
        }
        if (room.gameid)
          throw new Error('That room already has two players. Press WATCH to spectate.');
      }
      const fallback = action === 'create' ? 'Player X' : 'Player O';
      const player = { ...session.player, name: name.trim() || fallback };
      await registerPlayer(player.playerid, player.name);
      setName(player.name);
      onChange({ ...session, player });
      if (action === 'save') {
        setMessage('Player name saved.');
        return;
      }
      room =
        action === 'create'
          ? await createRoom(player.playerid)
          : await joinRoom(room.roomid, player.playerid);
      onChange({
        ...session,
        player,
        active: { roomid: room.roomid, code: room.code, watch: false },
      });
    } catch (error) {
      if (saved && error.status === 404) {
        localStorage.removeItem('tictactoe.resume.' + saved.id);
        setOffers(resumeOffers());
      }
      setMessage(
        error.status === 404 ? 'Room not found. Check the code or create a room.' : error.message,
      );
    } finally {
      setBusy(false);
    }
  }

  return { name, setName, code, setCode, offers, busy, message, submit };
}
