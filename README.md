# Tic-Tac-Toe React

React 19 and Vite conversion of the vanilla JavaScript game. The code uses JavaScript and function components with `useState` and `useEffect`.

## Project structure

- `src/api/`: small fetch clients for players, rooms, and game history.
- `src/assets/styles/`: the responsive retro UI styles.
- `src/components/`: shared layout, feedback, board, button, and dialog components.
- `src/features/`: home, create/join room, waiting room, game, and history screens.
- `src/hooks/`: WebSocket subscription lifecycle.
- `src/lib/`: STOMP client setup.
- `src/store/`: app session, game state, room actions, and scores.
- `src/utils/`: game rules and date formatting.

## Run

1. Start the Spring Boot backend on port `8080`.
2. Run `npm install` in this folder.
3. Run `npm run dev` and open the local URL printed by Vite. Vite uses port `5500`, which is allowed by the backend's default CORS settings.

Optional settings: `VITE_API_BASE_URL` defaults to `http://localhost:8080/v1`; `VITE_WS_URL` defaults to `ws://localhost:8080/ws`.

Every accepted move is saved with `POST /v1/game/save`. Game history uses `GET /v1/player/{playerid}/games` and `GET /v1/game/{gameid}`. Spring keeps the plural route aliases too. Rematches wait until both players request one, then Spring assigns a new game ID and publishes the room update over WebSocket.
