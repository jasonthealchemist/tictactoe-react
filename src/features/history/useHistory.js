import { useEffect, useState } from 'react';
import { getHistoryPlayers, getPlayerGames } from '../../api/playersApi.js';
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

function useHistoryList(load, key) {
  const [result, setResult] = useState(null);

  useEffect(() => {
    if (!key) return;
    let active = true;
    // Let Strict Mode clean up its first effect before starting a request.
    queueMicrotask(async () => {
      if (!active) return;
      try {
        const list = await load(key);
        if (active) setResult({ key, list, error: '' });
      } catch (failure) {
        if (active) setResult({ key, list: [], error: failure.message });
      }
    });
    return () => {
      active = false;
    };
  }, [load, key]);

  if (key && result?.key === key) return { ...result, loading: false };
  return { list: [], loading: Boolean(key), error: '' };
}

export default function useHistory(selected) {
  const roster = useHistoryList(getHistoryPlayers, 'players');
  const byRoom = selected === null;
  const profile = roster.list.find((p) => p.playerid === selected);
  const games = useHistoryList(
    byRoom ? getAllGames : getPlayerGames,
    byRoom ? 'rooms' : profile?.playerid,
  );

  return {
    players: roster.list,
    profile,
    games: withRooms(games.list),
    loading: games.loading || (!byRoom && roster.loading),
    error: byRoom ? games.error : roster.error || games.error,
  };
}

export function useMoves(gameid) {
  const { list, loading, error } = useHistoryList(getGame, gameid);
  return { moves: loading || error ? null : list, error };
}
