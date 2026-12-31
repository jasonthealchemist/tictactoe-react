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
            X: {game.playerX || '—'}
            <br />
            O: {game.playerO || '—'}
            {game.opponent && (
              <>
                <br />
                Opp: {game.opponent}
              </>
            )}
          </td>
          <td className={resultClass(game.result)}>{game.result}</td>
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
          <td>{group.games[0].playerX || '—'}</td>
          <td>{group.games[0].playerO || '—'}</td>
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
