import PagedTable from './PagedTable.jsx';

export default function MovesTable({ moves }) {
  return (
    <PagedTable
      size={3}
      headers={['PLAYER', 'MARK', 'CELL', 'DATE']}
      rows={moves}
      renderRow={(move) => (
        <tr key={move.gameid + '-' + move.location}>
          <td>{move.playerName || move.playerid}</td>
          <td>{move.symbol}</td>
          <td>{move.location}</td>
          <td>{move.datesave}</td>
        </tr>
      )}
    />
  );
}
