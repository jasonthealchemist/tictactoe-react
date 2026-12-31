import Button from '../../components/ui/Button.jsx';

export default function CreateRoomButton({ onCreate, disabled }) {
  return <Button id="btn-create" onClick={onCreate} disabled={disabled}>CREATE ROOM</Button>;
}
