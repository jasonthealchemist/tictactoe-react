export default function Dialog({ title, children, actions }) {
  return <div className="overlay" role="presentation"><section className="card" role="dialog" aria-modal="true" aria-labelledby="dialog-title">
    <h2 id="dialog-title">{title}</h2><div>{children}</div><div className="actions">{actions}</div>
  </section></div>;
}
