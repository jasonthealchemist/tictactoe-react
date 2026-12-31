import Button from '../../components/ui/Button.jsx';

export default function HistoryGamesTable({ games, onSelect, showRoom = true }) {
  return <div className="table-wrap"><table className="history-table games">
    <thead><tr><th>GAME</th>{showRoom && <th>ROOM</th>}<th>X PLAYER</th><th>O PLAYER</th><th>RESULT</th><th>DATE</th><th>MOVES</th><th></th></tr></thead>
    <tbody>{games.map((game, index) => <tr key={game.gameid}>
      <td>GAME {game.gameNumber || index + 1}</td>{showRoom && <td>{game.room || 'NO ROOM'}</td>}
      <td>{game.playerX || '—'}</td><td>{game.playerO || '—'}</td><td>{game.result || 'INCOMPLETE'}</td>
      <td>{game.datestart || '—'}</td><td>{game.totalMoves ?? '—'}</td>
      <td><Button variant="alt" size="mini" onClick={() => onSelect(game.gameid)}>VIEW</Button></td>
    </tr>)}</tbody>
  </table></div>;
}
