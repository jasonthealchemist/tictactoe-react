import { useEffect, useState } from 'react';
import Button from '../../components/ui/Button.jsx';

function gamePageSize() {
  if (window.matchMedia('(max-height: 350px)').matches) return 1;
  if (window.matchMedia('(max-height: 600px) and (min-aspect-ratio: 6/5)').matches) return 2;
  return 4;
}

export default function PagedTable({ headers, rows, renderRow, size: fixedSize }) {
  const [size, setSize] = useState(() => fixedSize || gamePageSize());
  const [anchor, setAnchor] = useState(0);

  useEffect(() => {
    if (fixedSize) return;
    function resize() {
      setSize(gamePageSize());
    }
    window.addEventListener('resize', resize);
    return () => window.removeEventListener('resize', resize);
  }, [fixedSize]);

  // Keep the same record visible when the phone rotates.
  const page = Math.floor(anchor / size);
  const pages = Math.ceil(rows.length / size);
  const first = page * size;
  return (
    <>
      <div className="table-wrap" tabIndex={0} aria-label="History records">
        <table className="history-table">
          <thead>
            <tr>
              {headers.map((title) => (
                <th key={title}>{title}</th>
              ))}
            </tr>
          </thead>
          <tbody>{rows.slice(first, first + size).map(renderRow)}</tbody>
        </table>
      </div>
      {pages > 1 && (
        <div className="pager">
          <Button
            size="mini"
            variant="alt"
            disabled={!page}
            onClick={() => setAnchor(first - size)}
          >
            ‹ PREV
          </Button>
          <span aria-live="polite">
            {page + 1} / {pages}
          </span>
          <Button
            size="mini"
            variant="alt"
            disabled={page + 1 >= pages}
            onClick={() => setAnchor(first + size)}
          >
            NEXT ›
          </Button>
        </div>
      )}
    </>
  );
}
