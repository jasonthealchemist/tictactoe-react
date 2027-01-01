# Tic-Tac-Toe React

This project converts the original vanilla JavaScript Tic-Tac-Toe game to React 19. Two players share a room code and take turns on a 3×3 board. Spectators can watch live, and players can review past games move by move.

[Project structure](#project-structure) · [Folder organization](#folder-organization) · [Run locally](#run-locally) · [Try a match](#try-a-match)

## Technologies

- **React 19 with JavaScript and JSX** for function components, props, and state management with `useState` and `useEffect`.
- **Vite** for the development server and production build.
- **CSS and Fontsource** for the responsive layout, animations, and retro fonts.
- **Fetch** for player registration, room actions, move saving, and history.
- **STOMP over WebSocket** for live updates from the Spring Boot 4 backend.

## Project structure

```text
tictactoe-react/
├── public/
│   └── logo.png
├── src/
│   ├── api/
│   │   ├── client.js
│   │   ├── gamesApi.js
│   │   ├── playersApi.js
│   │   └── roomsApi.js
│   ├── assets/
│   │   ├── styles/
│   │   │   ├── background.css
│   │   │   ├── base.css
│   │   │   ├── board.css
│   │   │   ├── controls.css
│   │   │   ├── fit.css
│   │   │   ├── game-info.css
│   │   │   ├── history.css
│   │   │   ├── landing.css
│   │   │   ├── layout.css
│   │   │   ├── motion.css
│   │   │   └── overlays.css
│   │   └── BackgroundSprites.js
│   ├── components/
│   │   ├── feedback/
│   │   │   ├── Message.jsx
│   │   │   └── Toast.jsx
│   │   ├── game/
│   │   │   └── PixelMark.jsx
│   │   ├── layout/
│   │   │   ├── Background.jsx
│   │   │   └── Header.jsx
│   │   └── ui/
│   │       ├── Button.jsx
│   │       └── Dialog.jsx
│   ├── config/
│   │   └── index.js
│   ├── features/
│   │   ├── game/
│   │   │   ├── Board.jsx
│   │   │   ├── GamePage.jsx
│   │   │   ├── ResultDialog.jsx
│   │   │   ├── Scoreboard.jsx
│   │   │   ├── WaitingRoom.jsx
│   │   │   ├── useGame.js
│   │   │   └── useGameRealtime.js
│   │   ├── history/
│   │   │   ├── GamesTable.jsx
│   │   │   ├── HistoryPage.jsx
│   │   │   ├── MovesTable.jsx
│   │   │   ├── PagedTable.jsx
│   │   │   ├── PlayerPicker.jsx
│   │   │   ├── ReplayPanel.jsx
│   │   │   └── useHistory.js
│   │   └── lobby/
│   │       ├── JoinRoomForm.jsx
│   │       ├── LiveRooms.jsx
│   │       ├── LobbyPage.jsx
│   │       ├── useLiveRooms.js
│   │       └── useLobby.js
│   ├── hooks/
│   │   └── useSession.js
│   ├── lib/
│   │   └── stompClient.js
│   ├── utils/
│   │   ├── dateSave.js
│   │   └── gameRules.js
│   ├── App.jsx
│   ├── index.css
│   └── main.jsx
├── .env.example
├── .gitignore
├── README.md
├── index.html
├── package-lock.json
├── package.json
└── vite.config.js
```

## Folder organization

[main.jsx](src/main.jsx) loads the fonts and styles and mounts React. [App.jsx](src/App.jsx) keeps the current session and chooses which page to display. Each feature keeps its page, components, and hooks together.

### `features/lobby`

[LobbyPage.jsx](src/features/lobby/LobbyPage.jsx) displays the instructions, player name, room controls, and **History** link. [JoinRoomForm.jsx](src/features/lobby/JoinRoomForm.jsx) lets players use the same eight-character code to join or watch.

[useLobby.js](src/features/lobby/useLobby.js) handles saving a name, creating or joining a room, watching a game, and resuming a saved session. It also supplies feedback when a code is missing or a room is full.

[LiveRooms.jsx](src/features/lobby/LiveRooms.jsx) lists active rooms, two at a time. [useLiveRooms.js](src/features/lobby/useLiveRooms.js) loads a snapshot, listens for changes on `/topic/rooms`, and polls when disconnected. The list disappears when the last room closes.

### `features/game`

[GamePage.jsx](src/features/game/GamePage.jsx) displays the waiting room until a second player joins. During a match, it brings the board, scores, turn indicator, and dialogs together.

| File | Responsibility |
| --- | --- |
| [WaitingRoom.jsx](src/features/game/WaitingRoom.jsx) | Shows the room code and lets the host copy it or cancel. |
| [Board.jsx](src/features/game/Board.jsx) | Renders nine cells, disables unavailable moves, and highlights the winning line. |
| [Scoreboard.jsx](src/features/game/Scoreboard.jsx) | Shows the players’ symbols and the score across rounds. |
| [ResultDialog.jsx](src/features/game/ResultDialog.jsx) | Shows the result and the available rematch or exit actions. |
| [useGame.js](src/features/game/useGame.js) | Determines the current turn and result, calculates scores, and handles moves, rematches, and leaving. |
| [useGameRealtime.js](src/features/game/useGameRealtime.js) | Refreshes the waiting room and board on WebSocket notifications and polls while disconnected. |

### `features/history`

[HistoryPage.jsx](src/features/history/HistoryPage.jsx) lets users browse games by player or room. [useHistory.js](src/features/history/useHistory.js) loads players, games, and moves and groups games by room.

- `GamesTable.jsx` displays game summaries and room groups.
- `MovesTable.jsx` lists the player, mark, cell, and save time for each move.
- `PagedTable.jsx` adjusts the number of games per page on short screens and keeps the current record in view when the phone rotates.
- `PlayerPicker.jsx` groups profiles by name and lets players choose a separate history when names match.
- `ReplayPanel.jsx` shows the outcome and replays the moves in ascending `datesave` order, two seconds apart. **Restart** returns to the first move during playback.

### `components`

Shared components are grouped by purpose. For example, the interactive board belongs to the game feature. Both the live board and the history replay use [PixelMark.jsx](src/components/game/PixelMark.jsx) to draw X and O, so it lives in the shared folder.

| Folder | Contents |
| --- | --- |
| [feedback](src/components/feedback) | Inline messages and temporary notifications. |
| [game](src/components/game) | Pixel graphics for X and O. |
| [layout](src/components/layout) | The header and animated background shown across screens. |
| [ui](src/components/ui) | Reusable buttons and dialogs. |

### `hooks`

- [useSession.js](src/hooks/useSession.js) keeps a separate player identity for each tab and restores the session after a refresh. After a tab closes, players can reconnect for five minutes and spectators can return for two hours in the same browser.

### Support folders

| Folder | Responsibility |
| --- | --- |
| [api](src/api) | `client.js` handles JSON requests and errors. The other files group operations by games, players, and rooms. |
| [assets](src/assets) | Contains background sprite data and CSS files grouped by screen or visual element. [index.css](src/index.css) imports the styles. |
| [config](src/config) | Defines the backend URLs and the delay between replay moves. |
| [lib](src/lib) | Configures the STOMP client and its reconnect delay. |
| [utils](src/utils) | `gameRules.js` builds boards and checks wins and draws. `dateSave.js` formats move timestamps. |
| [public](public) | Contains the game icon served by Vite. |

## Run locally

Install Node.js with npm and start the Spring Boot backend with JDK 25 on port `8080`. Check that [Actuator health](http://localhost:8080/actuator/health) reports `UP`.

Run these commands from the React project folder.

```sh
npm ci
npm run dev
```

Open [http://localhost:5500](http://localhost:5500). Run `npm run build` to create a production build in `dist/`.

### Optional configuration

The [default settings](src/config/index.js) match [the environment example](.env.example).
You can use them directly or copy them into `.env.local` and restart Vite.

```dotenv
VITE_API_URL=/tictactoe-springboot/api/v1
VITE_WS_URL=/ws
```

[Vite](vite.config.js) proxies these paths in development and preview. It forwards
`/tictactoe-springboot/api/v1/game/save` to `http://127.0.0.1:8080/v1/game/save`
and WebSocket connections at `/ws` to the same backend. For a different backend port,
set `SPRING_BOOT_URL` in your shell before starting Vite. If you change the frontend
port, include its origin in Spring's `TICTACTOE_CORS_ORIGINS`.

To check the production build locally, stop the dev server and run `npm run preview`.
When hosting `dist/` elsewhere, configure the host to forward the same paths and
support WebSocket upgrades.

## Try a match

1. Open the game in two tabs and save a different name in each.
2. Select **Create Room** in the first tab. In the second tab, choose **Join** from **Live Rooms** or enter the code manually.
3. Open a third tab and select **Watch** for that room. The spectator should see the moves but cannot play.
4. Play the top-left, middle-left, top-center, middle-center, and top-right cells in order. X should win across the top row.
5. Select **Play Again** in both player tabs. The first player to request the rematch gets X. The room keeps the score and starts a new game.
6. Quit the match and open **History**. Select **View** on the completed game, then **Replay** to watch the five moves again.
