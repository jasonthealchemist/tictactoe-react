import { useEffect, useState } from 'react';
import { createRoom, getRooms, joinRoom, leaveRoom, requestRematch } from '../api/roomsApi.js';
import { getGame, saveMove } from '../api/gamesApi.js';
import { registerPlayer } from '../api/playersApi.js';
import { ACTIVE_SESSION_KEY, PLAYER_ID_KEY, PLAYER_NAME_KEY } from '../config/index.js';
import { boardFromMoves, evaluate } from '../utils/gameRules.js';
import { dateSave } from '../utils/dateSave.js';

const blankScore = () => ({ you: 0, opp: 0, draws: 0 });
const readJson = (key, fallback) => { try { return JSON.parse(localStorage.getItem(key)) || fallback; } catch { return fallback; } };
const readRoomScore = (playerid, roomid) => readJson(`tictactoe.scores.${playerid}.${roomid}`, blankScore());

function getPlayerId() {
  let id = localStorage.getItem(PLAYER_ID_KEY);
  if (!id) { id = crypto.randomUUID(); localStorage.setItem(PLAYER_ID_KEY, id); }
  return id;
}

function messageOf(error) { return error?.message || 'The request failed. Please try again.'; }

export default function useAppStore() {
  const [playerid] = useState(getPlayerId);
  const [name, setName] = useState(() => localStorage.getItem(PLAYER_NAME_KEY) || '');
  const [nameInput, setNameInput] = useState(() => localStorage.getItem(PLAYER_NAME_KEY) || '');
  const [roomCode, setRoomCode] = useState('');
  const [view, setView] = useState('home');
  const [room, setRoom] = useState(null);
  const [role, setRole] = useState('player');
  const [symbol, setSymbol] = useState('X');
  const [moves, setMoves] = useState([]);
  const [scores, setScores] = useState(blankScore);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [toast, setToast] = useState('');
  const [rematchWaiting, setRematchWaiting] = useState(false);
  const [quitConfirm, setQuitConfirm] = useState(false);
  const [sessionReady, setSessionReady] = useState(false);
  const [observedGameId, setObservedGameId] = useState(null);
  const activeMoves = room?.gameid ? moves.filter(move => move.gameid === room.gameid) : moves;
  const board = boardFromMoves(activeMoves);
  const result = evaluate(board);
  const turn = activeMoves.length % 2 === 0 ? 'X' : 'O';

  useEffect(() => {
    let active = true;
    async function restoreSession() {
      const saved = readJson(ACTIVE_SESSION_KEY, null);
      try {
        if (saved?.roomid) {
          const found = (await getRooms()).find(item => item.roomid === saved.roomid);
          if (active && found) {
            setRoom(found);
            setRole(saved.role === 'spectator' ? 'spectator' : 'player');
            setSymbol(saved.symbol === 'O' ? 'O' : 'X');
            setScores(readRoomScore(playerid, found.roomid));
            if (found.gameid) {
              const savedMoves = await getGame(found.gameid).catch(error => {
                if (error.status === 404) return [];
                throw error;
              });
              if (active) setMoves(savedMoves);
              if (active) setView('game');
            } else if (active) setView('lobby');
          } else if (active) localStorage.removeItem(ACTIVE_SESSION_KEY);
        }
      } catch (error) {
        if (active) { setMessage(messageOf(error)); setView('resumeError'); }
      } finally {
        if (active) setSessionReady(true);
      }
    }
    restoreSession();
    return () => { active = false; };
  }, [playerid]);

  useEffect(() => {
    if (!sessionReady) return;
    if (room && (view === 'game' || view === 'lobby')) {
      localStorage.setItem(ACTIVE_SESSION_KEY, JSON.stringify({ roomid: room.roomid, role, symbol }));
    } else if (view !== 'resumeError') localStorage.removeItem(ACTIVE_SESSION_KEY);
  }, [sessionReady, room, role, symbol, view]);

  useEffect(() => {
    if (room?.gameid && observedGameId && room.gameid !== observedGameId) {
      setMoves([]);
      setRematchWaiting(false);
    }
    if (room?.gameid && room.gameid !== observedGameId) setObservedGameId(room.gameid);
  }, [room?.gameid, observedGameId]);

  useEffect(() => {
    if (!result || !room?.gameid || role !== 'player') return;
    const resultKey = `tictactoe.result.${playerid}.${room.gameid}`;
    if (localStorage.getItem(resultKey)) return;
    localStorage.setItem(resultKey, 'saved');
    setScores(current => {
      const next = !result.winner ? { ...current, draws: current.draws + 1 }
        : result.winner === symbol ? { ...current, you: current.you + 1 }
          : { ...current, opp: current.opp + 1 };
      localStorage.setItem(`tictactoe.scores.${playerid}.${room.roomid}`, JSON.stringify(next));
      return next;
    });
  }, [result?.winner, room?.gameid, room?.roomid, role, symbol, playerid]);

  async function saveName() {
    const clean = nameInput.trim().slice(0, 50);
    if (!clean) { setMessage('Enter your name first.'); return false; }
    try {
      await registerPlayer(playerid, clean);
      setName(clean);
      localStorage.setItem(PLAYER_NAME_KEY, clean);
      setMessage('Player name saved.');
      return true;
    } catch (error) { setMessage(messageOf(error)); return false; }
  }

  async function ensurePlayer() {
    const clean = nameInput.trim().slice(0, 50);
    if (!clean) throw new Error('Enter your name first.');
    await registerPlayer(playerid, clean);
    setName(clean);
    localStorage.setItem(PLAYER_NAME_KEY, clean);
  }

  async function createNewRoom() {
    setMessage('');
    try {
      await ensurePlayer();
      const created = await createRoom(playerid);
      setRoom(created); setRole('player'); setSymbol('X'); setMoves([]);
      setScores(readRoomScore(playerid, created.roomid)); setRematchWaiting(false); setView('lobby');
    } catch (error) { setMessage(messageOf(error)); }
  }

  async function joinExistingRoom() {
    const roomid = roomCode.trim();
    setMessage('');
    if (!roomid) { setMessage('Type the room code first.'); return; }
    try {
      await ensurePlayer();
      const joined = await joinRoom(roomid, playerid);
      setRoom(joined); setRole('player'); setSymbol('O'); setMoves([]);
      setScores(readRoomScore(playerid, joined.roomid)); setRematchWaiting(false); setView('game');
    } catch (error) { setMessage(messageOf(error)); }
  }

  async function watchRoom() {
    const roomid = roomCode.trim();
    setMessage('');
    if (!roomid) { setMessage('Type the room code first.'); return; }
    try {
      const found = (await getRooms()).find(item => item.roomid.toLowerCase() === roomid.toLowerCase());
      if (!found?.gameid) throw new Error('No full, running game with that room code.');
      const savedMoves = await getGame(found.gameid).catch(error => {
        if (error.status === 404) return [];
        throw error;
      });
      setRoom(found); setRole('spectator'); setMoves(savedMoves); setView('game');
    } catch (error) { setMessage(messageOf(error)); }
  }

  const [onMove] = useState(() => incoming => {
    setMoves(current => current.some(move => move.location === incoming.location)
      ? current
      : [...current, incoming].sort((a, b) => a.datesave.localeCompare(b.datesave)));
  });
  const [onRoom] = useState(() => updated => {
    setRoom(updated);
    if (updated.gameid) setView(current => current === 'lobby' ? 'game' : current);
  });
  const [onRoomClosed] = useState(() => () => {
    setMessage('The other player left the room.');
    setView('ended');
    localStorage.removeItem(ACTIVE_SESSION_KEY);
  });

  async function playMove(index) {
    if (saving || role === 'spectator' || result || board[index] || turn !== symbol || !room?.gameid) return;
    const move = { gameid: room.gameid, playerid, playerName: name, symbol, location: index, datesave: dateSave() };
    setSaving(true); setMessage('');
    try {
      await saveMove(move);
      const savedRooms = readJson('tictactoe.rooms', {});
      savedRooms[move.gameid] = room.roomid;
      localStorage.setItem('tictactoe.rooms', JSON.stringify(savedRooms));
      setMoves(current => current.some(saved => saved.location === index) ? current : [...current, move]);
    } catch (error) { setMessage(messageOf(error)); }
    finally { setSaving(false); }
  }

  async function playAgain() {
    if (!room || role !== 'player') return;
    setMessage('');
    try {
      const updated = await requestRematch(room.roomid, playerid);
      if (updated.gameid !== room.gameid) {
        setRoom(updated); setMoves([]); setRematchWaiting(false); setMessage('');
      } else setRematchWaiting(true);
    } catch (error) { setMessage(messageOf(error)); }
  }

  async function leaveGame() {
    const leavingRoom = room;
    setQuitConfirm(false);
    setRoom(null);
    setMoves([]);
    setRematchWaiting(false);
    setView('home');
    try {
      if (leavingRoom && role === 'player') await leaveRoom(leavingRoom.roomid, playerid);
    } catch (error) {
      setMessage(messageOf(error));
    }
  }

  async function copyRoomCode() {
    if (!room) return;
    try { await navigator.clipboard.writeText(room.roomid); setToast('Room code copied'); setTimeout(() => setToast(''), 1800); }
    catch { setMessage('Select the room code and copy it.'); }
  }

  function showHistory() { setMessage(''); setView('history'); }
  function goHome() { setRoom(null); setMoves([]); setView('home'); setMessage(''); }

  return {
    playerid, name, nameInput, setNameInput, roomCode, setRoomCode,
    view, setView, room, role, symbol, moves, board, result, turn, scores,
    saving, message, setMessage, toast, rematchWaiting, quitConfirm, sessionReady,
    setQuitConfirm, saveName, createNewRoom, joinExistingRoom, watchRoom,
    playMove, playAgain, leaveGame, copyRoomCode, showHistory, goHome,
    onMove, onRoom, onRoomClosed
  };
}
