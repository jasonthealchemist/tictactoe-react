import { useEffect } from 'react';

export default function Dialog({ title, children, actions, onCancel }) {
  useEffect(() => {
    const dialog = document.getElementById('game-dialog');
    dialog.showModal();
    return () => dialog.close();
  }, []);

  return (
    <dialog
      id="game-dialog"
      className="overlay"
      aria-labelledby="dialog-title"
      onCancel={(event) => {
        event.preventDefault();
        onCancel?.();
      }}
    >
      <div className="card">
        <h2 id="dialog-title">{title}</h2>
        {children}
        <div className="actions">{actions}</div>
      </div>
    </dialog>
  );
}
