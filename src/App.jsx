import { useEffect, useState } from 'react';
import Header from './components/layout/Header.jsx';
import Background from './components/layout/Background.jsx';
import LobbyPage from './features/lobby/LobbyPage.jsx';
import GamePage from './features/game/GamePage.jsx';
import HistoryPage from './features/history/HistoryPage.jsx';
import useSession from './hooks/useSession.js';

export default function App() {
  const [session, setSession] = useSession();
  const [history, setHistory] = useState(window.location.hash === '#history');

  useEffect(() => {
    function navigate() {
      setHistory(window.location.hash === '#history');
    }
    window.addEventListener('hashchange', navigate);
    return () => window.removeEventListener('hashchange', navigate);
  }, []);

  function goHome() {
    window.location.hash = '';
    setHistory(false);
    setSession((current) => ({ ...current, active: null }));
  }

  function page() {
    if (!session) return <p role="status">Checking game session…</p>;
    if (session.active) return <GamePage session={session} onHome={goHome} />;
    if (history) return <HistoryPage player={session.player} onBack={goHome} />;
    return <LobbyPage session={session} onChange={setSession} />;
  }

  return (
    <>
      <Background />
      <main className="screen">
        <div className="inner">
          <Header />
          {page()}
        </div>
      </main>
    </>
  );
}
