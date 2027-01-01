import PagedTable from './PagedTable.jsx';

export default function MovesTable({ moves }) {
  return (
    <PagedTable
      size={3}
      headers={['PLAYER', 'MARK', 'CELL', 'DATE']}
      rows={moves}
      renderRow={(move) => (
        <tr key={move.gameid + '-' + move.location}>
          <td>
            <span title={move.playerName || move.playerid}>{move.playerName || move.playerid}</span>
          </td>
          <td>{move.symbol}</td>
          <td>{move.location}</td>
          <td>{move.datesave}</td>
        </tr>
      )}
    />
  );
}
