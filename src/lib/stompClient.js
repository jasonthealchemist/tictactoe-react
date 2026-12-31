import { Client } from '@stomp/stompjs';
import { WS_URL } from '../config/index.js';

export function createStompClient(onConnect) {
  return new Client({ brokerURL: WS_URL, reconnectDelay: 3000, onConnect });
}
