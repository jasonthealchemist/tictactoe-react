import { request } from './client.js';

export function saveMove(move) {
  return request('/game/save', { method: 'POST', body: JSON.stringify(move) });
}

export async function getAllGames() {
  return (await request('/games')).list || [];
}

export async function getGame(gameid) {
  const moves = (await request(`/game/${encodeURIComponent(gameid)}`)).list || [];
  return [...moves].sort((a, b) => a.datesave.localeCompare(b.datesave));
}
