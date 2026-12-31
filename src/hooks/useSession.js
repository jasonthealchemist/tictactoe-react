import { useEffect, useState } from 'react';

const tabKey = 'tictactoe.tabSession';
const prefix = 'tictactoe.resume.';

function read(value) {
  try {
    return JSON.parse(value);
  } catch {
    return null;
  }
}

function newSession() {
  return {
    id: crypto.randomUUID(),
    player: { playerid: crypto.randomUUID(), name: '' },
    active: null,
  };
}

// A duplicated browser tab can inherit the original tab's sessionStorage.
async function claimTab() {
  const saved = read(sessionStorage.getItem(tabKey));
  if (!saved) {
    const tab = newSession();
    const playerid = sessionStorage.getItem('tictactoe.playerId');
    if (playerid)
      tab.player = { playerid, name: sessionStorage.getItem('tictactoe.playerName') || '' };
    return tab;
  }
  if (!window.BroadcastChannel) return saved;
  const channel = new BroadcastChannel('tictactoe.tabs');
  const taken = await new Promise((resolve) => {
    const timer = setTimeout(() => resolve(false), 200);
    channel.onmessage = ({ data }) => {
      if (data.taken === saved.id) {
        clearTimeout(timer);
        resolve(true);
      }
    };
    channel.postMessage({ ask: saved.id });
  });
  channel.close();
  return taken ? newSession() : saved;
}

export function resumeOffers() {
  const offers = [];
  for (const key of Object.keys(localStorage).filter((key) => key.startsWith(prefix))) {
    const record = read(localStorage.getItem(key));
    if (!record?.active) continue;
    const age = Date.now() - record.lastSeen;
    const lifetime = record.active.watch ? 7200000 : 300000;
    if (age > lifetime) localStorage.removeItem(key);
    else if (record.closed || age > 10000) offers.push(record);
  }
  return offers;
}

export default function useSession() {
  const [session, setSession] = useState(null);

  useEffect(() => {
    let active = true;
    claimTab().then((tab) => {
      if (active) setSession(tab);
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!session) return;
    sessionStorage.setItem(tabKey, JSON.stringify(session));
    const channel = window.BroadcastChannel && new BroadcastChannel('tictactoe.tabs');
    if (channel)
      channel.onmessage = ({ data }) => {
        if (data.ask === session.id) channel.postMessage({ taken: session.id });
      };

    const key = prefix + session.id;
    function remember(closed = false) {
      localStorage.setItem(key, JSON.stringify({ ...session, lastSeen: Date.now(), closed }));
    }
    function hide() {
      remember(true);
    }
    function show() {
      remember();
    }
    let timer;
    if (session.active) {
      remember();
      timer = setInterval(show, 3000);
      window.addEventListener('pagehide', hide);
      window.addEventListener('pageshow', show);
    } else localStorage.removeItem(key);

    return () => {
      channel?.close();
      clearInterval(timer);
      window.removeEventListener('pagehide', hide);
      window.removeEventListener('pageshow', show);
    };
  }, [session]);

  return [session, setSession];
}
