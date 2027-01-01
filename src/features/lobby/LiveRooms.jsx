import { useState } from 'react';
import Button from '../../components/ui/Button.jsx';

export default function LiveRooms({ rooms, busy, onSubmit }) {
  const [page, setPage] = useState(0);
  const pages = Math.ceil(rooms.length / 2);
  if (!pages) return null;
  const current = Math.min(page, pages - 1);

  return (
    <section className="live-rooms" aria-label="Live rooms">
      <h2 className="sub">LIVE ROOMS</h2>
      <div className="live-room-list" aria-live="polite">
        {pages > 1 && (
          <Button
            variant="alt"
            aria-label="Previous rooms"
            disabled={!current}
            onClick={() => setPage(current - 1)}
          >
            ‹
          </Button>
        )}
        {rooms.slice(current * 2, current * 2 + 2).map((room) => {
          const action = room.status === 'OPEN' ? 'join' : 'watch';
          return (
            <Button
              key={room.roomid}
              variant="alt"
              disabled={busy}
              onClick={() => onSubmit(action, { roomCode: room.code })}
            >
              {action.toUpperCase()} <span>{room.code}</span>
            </Button>
          );
        })}
        {pages > 1 && (
          <Button
            variant="alt"
            aria-label="Next rooms"
            disabled={current === pages - 1}
            onClick={() => setPage(current + 1)}
          >
            ›
          </Button>
        )}
      </div>
    </section>
  );
}
