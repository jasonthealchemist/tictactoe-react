import Button from '../../components/ui/Button.jsx';

export default function JoinRoomForm({ value, onChange, onJoin, onWatch }) {
  return <div className="join">
    <input value={value} maxLength="36" placeholder="ROOM CODE" aria-label="Room code" onChange={event => onChange(event.target.value)} />
    <Button variant="alt" onClick={onJoin}>JOIN</Button>
    <Button variant="alt" onClick={onWatch}>WATCH</Button>
  </div>;
}
