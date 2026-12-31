# Tic-Tac-Toe React

This project converts the original vanilla JavaScript Tic-Tac-Toe game to React 19 with Vite. It uses JavaScript, JSX and CSS and connects to Spring Boot 4 through REST and STOMP over WebSocket. Fonts, sprites and the icon are local.

## Run locally

1. Start the Spring Boot project with JDK 25 on port 8080. Check [Actuator health](http://localhost:8080/actuator/health).
2. From this folder, run `npm ci` and `npm run dev`. Use a current Node.js installation with npm.
3. Open [the game](http://localhost:5500) in two tabs. Save a name in each tab. Create a room in the first and join with the eight-character code in the second.
4. In another tab, enter the same code and press **Watch**. The spectator follows the game and rematches without occupying a player seat.

The default URLs are in [the example configuration](.env.example). To override them, copy that file to `.env.local` and restart Vite. Allow the frontend origin in Spring's `TICTACTOE_CORS_ORIGINS` when changing the frontend port.

## How a round works

- Each tab has its own player ID. Refreshing keeps it. Closing a tab offers reconnection in the same browser for five minutes for players or two hours for spectators. This is a local training app with no authentication.
- X starts. A click sends one `POST /v1/game/save` with `gameid`, `playerid`, `symbol`, `location` (0–8) and `datesave`. Spring validates the turn and stores the move. The UI uses confirmed server data.
- The waiting room and active game subscribe to `/topic/rooms`. A game also subscribes to `/topic/games/{gameid}` and reloads its board from `GET /v1/rooms/{roomid}`. REST polling covers a disconnected socket.
- After a win or draw, both players must press **Play Again**. The first requester gets X. Scores stay in the room and each round has its own game ID. Quitting closes the room and retains saved history.
- **History** loads `GET /v1/player/{playerid}/games`. Choose another player or use **By Room** to group all games. **View** loads `GET /v1/game/{gameid}`. The list and replay follow ascending `datesave`, with two seconds between moves. Older games without a room code appear under **No Room**.

## Code map

| Folder | Responsibility |
| --- | --- |
| [src/features/lobby](src/features/lobby) | Player name, creating, joining, watching and reconnecting |
| [src/features/game](src/features/game) | Waiting room, board, turn actions, scores and result dialogs |
| [src/features/history](src/features/history) | Queries, paginated tables and replay |
| [src/components](src/components) | Shared controls, feedback, layout and pixel marks |
| [src/hooks](src/hooks) | Tab identity and real-time board updates |
| [src/api](src/api) | Fetch requests and API error messages |
| [src/config](src/config), [src/lib](src/lib) | Environment settings and STOMP setup |
| [src/utils](src/utils), [src/assets](src/assets) | Game rules, date formatting, sprites and responsive styles |

[App.jsx](src/App.jsx) selects the active screen. Function components use props, `useState` and `useEffect`. Feature-specific hooks stay with their screens.

## Test

Run `npm test` for game logic and date formatting, and `npm run build` for the production bundle.

The browser suite uses installed Google Chrome via Playwright. It creates real players and games. Use a separate data folder to keep demo history clean. For example, start the packaged Spring Boot app in a terminal in the backend folder.

```powershell
java -jar target/tictactoe-springboot-0.0.1-SNAPSHOT.jar --server.port=18580 --tictactoe.data-dir=./target/ui-test --tictactoe.cors.allowed-origins=http://localhost:15500
```

Then start Vite from this folder in another terminal.

```powershell
$env:VITE_API_BASE_URL='http://127.0.0.1:18580/v1'
$env:VITE_WS_URL='ws://127.0.0.1:18580/ws'
npm run dev -- --port 15500
```

Run the browser suite from this folder in a third terminal.

```powershell
$env:UI_URL='http://localhost:15500'
npm run test:ui
```

The suite checks multiple tabs, responsiveness, REST and socket updates, X and O wins, a draw, spectator behavior, reconnecting, rematches, history and replay. It uses real 400 and 404 responses and simulates a 500 response in Chrome. Screenshots are written to the ignored `test-results/` directory.
