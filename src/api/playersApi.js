import { request } from './client.js';

export function registerPlayer(playerid, name) {
  return request('/players/register', { method: 'POST', body: JSON.stringify({ playerid, name }) });
}

export async function getHistoryPlayers() {
  return (await request('/players?withGames=true')).list || [];
}

export async function getPlayerGames(playerid) {
  return (await request(`/player/${encodeURIComponent(playerid)}/games`)).list || [];
}
