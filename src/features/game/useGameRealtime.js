import { useEffect, useState } from 'react';
import { getRoom } from '../../api/roomsApi.js';
import { createStompClient } from '../../lib/stompClient.js';

export default function useGameRealtime(roomid) {
  const [snapshot, setSnapshot] = useState(null);
  const [error, setError] = useState('');
  const [closed, setClosed] = useState(false);
  const [revision, setRevision] = useState(0);
  const gameid = snapshot?.room.gameid;

  // One snapshot covers the lobby, an empty board, and every saved turn.
  useEffect(() => {
    if (closed) return;
    let active = true;
    getRoom(roomid)
      .then((data) => {
        if (!active) return;
        setSnapshot(data);
        setError('');
      })
      .catch((failure) => {
        if (!active) return;
        if (failure.status === 404) setClosed(true);
        setError(failure.message);
      });
    return () => {
      active = false;
    };
  }, [roomid, revision, closed]);

  useEffect(() => {
    if (closed) return;
    function refresh() {
      setRevision((value) => value + 1);
    }
    const client = createStompClient(() => {
      client.subscribe('/topic/rooms', (frame) => {
        const rooms = JSON.parse(frame.body).list;
        if (rooms.some((room) => room.roomid === roomid)) refresh();
        else setClosed(true);
      });
      if (gameid) client.subscribe('/topic/games/' + gameid, refresh);
      // Catch up after the subscriptions are active, including on reconnect.
      refresh();
    });
    client.activate();
    const timer = setInterval(() => {
      if (!client.connected) refresh();
    }, 3000);
    window.addEventListener('focus', refresh);
    return () => {
      clearInterval(timer);
      window.removeEventListener('focus', refresh);
      client.deactivate();
    };
  }, [roomid, gameid, closed]);

  return { snapshot, error, closed, refresh: () => setRevision((value) => value + 1) };
}
