import { request } from './client.js';

export function registerPlayer(playerid, name) {
  return request('/players/register', { method: 'POST', body: JSON.stringify({ playerid, name }) });
}

export async function getPlayers() {
  return (await request('/players')).list || [];
}

export async function getPlayerGames(playerid) {
  return (await request(`/player/${encodeURIComponent(playerid)}/games`)).list || [];
}
