import Button from '../../components/ui/Button.jsx';
import Message from '../../components/feedback/Message.jsx';

export default function WaitingRoomPage({ room, message, onCopy, onCancel }) {
  return <section className="view landing">
    <h2 className="sub">WAITING FOR PLAYER 2</h2>
    <p className="code">{room?.roomid}</p>
    <Button variant="alt" onClick={onCopy}>COPY ROOM CODE</Button>
    <Message role="status">Share this room code with the other player.</Message>
    <Message>{message}</Message>
    <Button onClick={onCancel}>CANCEL</Button>
  </section>;
}
