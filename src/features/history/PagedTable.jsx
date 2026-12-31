import { useState } from 'react';
import Button from '../../components/ui/Button.jsx';

export default function PagedTable({ headers, rows, renderRow, size = 4 }) {
  const [page, setPage] = useState(0);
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
          <Button size="mini" variant="alt" disabled={!page} onClick={() => setPage(page - 1)}>
            ‹ PREV
          </Button>
          <span aria-live="polite">
            {page + 1} / {pages}
          </span>
          <Button
            size="mini"
            variant="alt"
            disabled={page + 1 >= pages}
            onClick={() => setPage(page + 1)}
          >
            NEXT ›
          </Button>
        </div>
      )}
    </>
  );
}
