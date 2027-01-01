import Button from '../../components/ui/Button.jsx';
import PagedTable from './PagedTable.jsx';

function resultClass(result) {
  if (result.startsWith('LOST')) return 'result-loss';
  if (result === 'DRAW') return 'result-draw';
  return result === 'INCOMPLETE' ? 'result-playing' : 'result-win';
}

export default function GamesTable({ games, onSelect }) {
  return (
    <PagedTable
      headers={['GAME / ROOM', 'PLAYERS', 'RESULT', 'DATE / MOVES', 'VIEW']}
      rows={games}
      renderRow={(game) => (
        <tr key={game.gameid}>
          <td>
            GAME {game.gameNumber}
            <br />
            {game.room}
          </td>
          <td>
            <span title={game.playerX}>X: {game.playerX || '—'}</span>
            <span title={game.playerO}>O: {game.playerO || '—'}</span>
            {game.opponent && <span title={game.opponent}>Opp: {game.opponent}</span>}
          </td>
          <td className={resultClass(game.result)}>
            <span className="game-result" title={game.result}>
              {game.result}
            </span>
          </td>
          <td>
            {game.datestart}
            <br />
            {game.totalMoves} moves
          </td>
          <td>
            <Button variant="alt" size="mini" onClick={() => onSelect(game)}>
              VIEW
            </Button>
          </td>
        </tr>
      )}
    />
  );
}

export function RoomsTable({ rooms, onSelect }) {
  return (
    <PagedTable
      headers={['ROOM', 'GAMES', 'X PLAYER', 'O PLAYER', 'VIEW']}
      rows={rooms}
      renderRow={(group) => (
        <tr key={group.room}>
          <td>{group.room}</td>
          <td>{group.games.length}</td>
          <td>
            <span title={group.games[0].playerX}>{group.games[0].playerX || '—'}</span>
          </td>
          <td>
            <span title={group.games[0].playerO}>{group.games[0].playerO || '—'}</span>
          </td>
          <td>
            <Button variant="alt" size="mini" onClick={() => onSelect(group)}>
              VIEW ROOM
            </Button>
          </td>
        </tr>
      )}
    />
  );
}
