export const API_BASE_URL = import.meta.env.VITE_API_URL || '/tictactoe-springboot/api/v1';
const socket = new URL(import.meta.env.VITE_WS_URL || '/ws', window.location.origin);
if (socket.protocol === 'http:') socket.protocol = 'ws:';
if (socket.protocol === 'https:') socket.protocol = 'wss:';
export const WS_URL = socket.href;
export const REPLAY_DELAY = 2000;
