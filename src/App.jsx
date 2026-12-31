import useAppStore from './store/useAppStore.js';
import useGameRealtime from './hooks/useGameRealtime.js';
import Header from './components/layout/Header.jsx';
import Toast from './components/feedback/Toast.jsx';
import Dialog from './components/ui/Dialog.jsx';
import Button from './components/ui/Button.jsx';
import HomePage from './features/home/HomePage.jsx';
import WaitingRoomPage from './features/waiting-room/WaitingRoomPage.jsx';
import GamePage from './features/game/GamePage.jsx';
import HistoryPage from './features/history/HistoryPage.jsx';

export default function App() {
  const store = useAppStore();
  useGameRealtime({
    view: store.view,
    room: store.room,
    onMove: store.onMove,
    onRoom: store.onRoom,
    onRoomClosed: store.onRoomClosed
  });

  let page;
  if (!store.sessionReady) {
    page = <section className="view landing"><h2 className="sub">CHECKING GAME SESSION…</h2></section>;
  } else if (store.view === 'lobby') {
    page = <WaitingRoomPage room={store.room} message={store.message} onCopy={store.copyRoomCode} onCancel={() => store.setQuitConfirm(true)} />;
  } else if (store.view === 'game') {
    page = <GamePage store={store} />;
  } else if (store.view === 'history') {
    page = <HistoryPage playerid={store.playerid} playerName={store.name} message={store.message} setMessage={store.setMessage} onBack={store.goHome} />;
  } else if (store.view === 'ended') {
    page = <section className="view landing"><h2 className="sub">GAME ENDED</h2><p className="msg">{store.message}</p><Button onClick={store.goHome}>BACK TO HOME</Button></section>;
  } else if (store.view === 'resumeError') {
    page = <section className="view landing"><h2 className="sub">RECONNECTING</h2><p className="msg">{store.message}</p><Button onClick={() => window.location.reload()}>TRY AGAIN</Button><Button variant="alt" onClick={store.goHome}>HOME</Button></section>;
  } else {
    page = <HomePage store={store} />;
  }

  return <>
    <div className="bg" aria-hidden="true"><div className="bg-layer stars-a" /><div className="bg-layer stars-b" /><div className="bg-layer bg-crt" /></div>
    <main className="screen"><div className="inner"><Header />{page}</div><Toast message={store.toast} /></main>
    {store.quitConfirm && <Dialog title="QUIT?" actions={<>
      <Button onClick={store.leaveGame}>YES, QUIT</Button>
      <Button variant="alt" onClick={() => store.setQuitConfirm(false)}>KEEP PLAYING</Button>
    </>}><p>{store.role === 'spectator' ? 'You will stop watching this game.' : 'This ends the game for both players.'}</p></Dialog>}
  </>;
}
