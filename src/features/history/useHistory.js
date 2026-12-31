import { useEffect, useState } from 'react';
import { getPlayers, getPlayerGames } from '../../api/playersApi.js';
import { getAllGames, getGame } from '../../api/gamesApi.js';

function withRooms(games) {
  let index;
  try {
    index = JSON.parse(localStorage.getItem('tictactoe.rooms'));
  } catch {
    index = {};
  }
  return games.map((game, i) => ({
    ...game,
    room: game.roomCode || index?.[game.gameid] || 'NO ROOM',
    gameNumber: game.gameNumber || i + 1,
  }));
}

export function groupRooms(games) {
  const groups = new Map();
  for (const game of games) {
    if (!groups.has(game.room)) groups.set(game.room, []);
    groups.get(game.room).push(game);
  }
  return [...groups]
    .map(([room, rows]) => ({
      room,
      games: rows
        .sort((a, b) => (a.datestart || '').localeCompare(b.datestart || ''))
        .map((game, i) => ({ ...game, gameNumber: i + 1 })),
    }))
    .sort(
      (a, b) =>
        Number(a.room === 'NO ROOM') - Number(b.room === 'NO ROOM') || a.room.localeCompare(b.room),
    );
}

export default function useHistory(playerid) {
  const [players, setPlayers] = useState([]);
  const [playerError, setPlayerError] = useState('');
  const [result, setResult] = useState(null);
  // Don't display a previous player's games while a different list is loading.
  const loading = result?.playerid !== playerid;
  const games = loading ? [] : result.games;
  const error = loading ? '' : result.error;

  useEffect(() => {
    let active = true;
    getPlayers()
      .then((list) => {
        if (active) setPlayers(list);
      })
      .catch((failure) => {
        if (active) setPlayerError(failure.message);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;
    const request = playerid ? getPlayerGames(playerid) : getAllGames();
    request
      .then((list) => {
        if (active) setResult({ playerid, games: withRooms(list), error: '' });
      })
      .catch((failure) => {
        if (active) setResult({ playerid, games: [], error: failure.message });
      });
    return () => {
      active = false;
    };
  }, [playerid]);

  return { players, games, loading, error, playerError };
}

export function useMoves(gameid) {
  const [moves, setMoves] = useState(null);
  const [error, setError] = useState('');
  useEffect(() => {
    let active = true;
    getGame(gameid)
      .then((rows) => {
        if (active) setMoves(rows);
      })
      .catch((failure) => {
        if (active) setError(failure.message);
      });
    return () => {
      active = false;
    };
  }, [gameid]);
  return { moves, error };
}
