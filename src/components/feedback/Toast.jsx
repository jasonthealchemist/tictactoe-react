export default function Toast({ message }) {
  return message ? (
    <p className="toast ok" role="status">
      {message}
    </p>
  ) : null;
}
