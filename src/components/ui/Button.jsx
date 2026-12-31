export default function Button({ variant = '', size = '', className = '', children, ...props }) {
  return (
    <button className={`btn ${variant} ${size} ${className}`.trim()} {...props}>
      {children}
    </button>
  );
}
