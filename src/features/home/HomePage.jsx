import Button from '../../components/ui/Button.jsx';
import Message from '../../components/feedback/Message.jsx';
import CreateRoomButton from '../create-room/CreateRoomButton.jsx';
import JoinRoomForm from '../join-room/JoinRoomForm.jsx';

export default function HomePage({ store }) {
  const { nameInput, setNameInput, roomCode, setRoomCode, message, saveName, createNewRoom, joinExistingRoom, watchRoom, showHistory } = store;
  return <section id="view-landing" className="view landing">
    <h2 className="sub">HOW TO PLAY</h2>
    <ol className="howto">
      <li>Save your name, then create a room or enter a room code.</li>
      <li>Two players take turns. Player 1 is <b>X</b>, player 2 is <b>O</b>.</li>
      <li>Get <b>three in a row</b> to win.</li>
      <li>Use <b>WATCH</b> with a full room code to spectate.</li>
    </ol>
    <div className="player-name-row">
      <input maxLength="50" placeholder="YOUR NAME" aria-label="Your player name" value={nameInput} onChange={event => setNameInput(event.target.value)} />
      <div className="player-name-actions"><Button variant="alt" onClick={saveName}>SAVE NAME</Button></div>
    </div>
    <CreateRoomButton onCreate={createNewRoom} />
    <JoinRoomForm value={roomCode} onChange={setRoomCode} onJoin={joinExistingRoom} onWatch={watchRoom} />
    <Button variant="alt" onClick={showHistory}>HISTORY</Button>
    <Message>{message}</Message>
  </section>;
}
