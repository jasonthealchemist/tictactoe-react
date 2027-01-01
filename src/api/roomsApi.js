import { request } from './client.js';

const playerBody = (playerid) => JSON.stringify({ playerid });

export async function getRooms() {
  return (await request('/rooms')).list;
}

export function createRoom(playerid) {
  return request('/rooms', { method: 'POST', body: playerBody(playerid) });
}

export function joinRoom(roomid, playerid) {
  return request(`/rooms/${encodeURIComponent(roomid)}/join`, {
    method: 'POST',
    body: playerBody(playerid),
  });
}

export function leaveRoom(roomid, playerid) {
  return request(`/rooms/${encodeURIComponent(roomid)}/leave`, {
    method: 'POST',
    body: playerBody(playerid),
  });
}

export function requestRematch(roomid, playerid) {
  return request(`/rooms/${encodeURIComponent(roomid)}/rematch`, {
    method: 'POST',
    body: playerBody(playerid),
  });
}

export function getRoom(id) {
  return request('/rooms/' + encodeURIComponent(id));
}
