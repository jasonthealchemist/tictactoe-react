import { useEffect } from 'react';
import { createStompClient } from '../lib/stompClient.js';

export default function useGameRealtime({ view, room, onMove, onRoom, onRoomClosed }) {
  useEffect(() => {
    if (!room || !['game', 'lobby'].includes(view)) return undefined;

    const client = createStompClient(() => {
      client.subscribe('/topic/rooms', frame => {
        try {
          const rooms = JSON.parse(frame.body)?.list || [];
          const updated = rooms.find(item => item.roomid === room.roomid);
          if (updated) onRoom(updated);
          else onRoomClosed();
        } catch { /* Ignore malformed WebSocket payloads. */ }
      });
      if (room.gameid) {
        client.subscribe(`/topic/games/${room.gameid}`, frame => {
          try { onMove(JSON.parse(frame.body)); }
          catch { /* Ignore malformed WebSocket payloads. */ }
        });
      }
    });

    client.activate();
    return () => { client.deactivate(); };
  }, [view, room?.roomid, room?.gameid, onMove, onRoom, onRoomClosed]);
}
