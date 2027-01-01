import { useEffect, useState } from 'react';
import { getRooms } from '../../api/roomsApi.js';
import { createStompClient } from '../../lib/stompClient.js';

export default function useLiveRooms() {
  const [rooms, setRooms] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    let pending = null;

    async function refresh() {
      const request = getRooms();
      pending = request;
      try {
        const list = await request;
        if (!active || pending !== request) return;
        setRooms(list);
        setError('');
      } catch (failure) {
        if (!active || pending !== request) return;
        setRooms([]);
        setError(failure.message);
      } finally {
        if (pending === request) pending = null;
      }
    }

    const client = createStompClient(() => {
      client.subscribe('/topic/rooms', (frame) => {
        if (!active) return;
        // A broadcast supersedes any older HTTP snapshot still in flight.
        pending = null;
        setRooms(JSON.parse(frame.body).list);
        setError('');
      });
      refresh();
    });
    client.activate();
    const timer = setInterval(() => {
      if (!client.connected && !pending) refresh();
    }, 3000);
    return () => {
      active = false;
      clearInterval(timer);
      client.deactivate();
    };
  }, []);

  return { rooms, error };
}
