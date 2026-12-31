export default function Message({ children, role = 'alert' }) {
  return (
    <p className="msg" role={role}>
      {children}
    </p>
  );
}
