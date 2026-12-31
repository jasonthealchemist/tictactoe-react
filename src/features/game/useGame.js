import { useState } from 'react';
import { saveMove } from '../../api/gamesApi.js';
import { leaveRoom, requestRematch } from '../../api/roomsApi.js';
import { dateSave } from '../../utils/dateSave.js';
import { boardFromMoves, evaluate } from '../../utils/gameRules.js';

function scoresFor(room, playerid, result) {
  const host = playerid === room.hostPlayerId;
  let you = host ? room.hostWins : room.guestWins;
  let opponent = host ? room.guestWins : room.hostWins;
  let draws = room.draws;
  const symbol = playerid === room.xPlayerId ? 'X' : 'O';
  if (result) {
    if (!result.winner) draws++;
    else if (result.winner === symbol) you++;
    else opponent++;
  }
  return { you, opponent, draws };
}

export default function useGame({ room, moves, player, watch, refresh, onHome }) {
  const [savedTurn, setSavedTurn] = useState(null);
  const movePending = savedTurn?.id === room.gameid && savedTurn.number === moves.length;
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [quit, setQuit] = useState(false);
  const [left, setLeft] = useState(false);
  const symbol = room.xPlayerId === player.playerid ? 'X' : 'O';
  const board = boardFromMoves(moves);
  const result = evaluate(board);
  const turn = moves.length % 2 === 0 ? 'X' : 'O';
  const scores = scoresFor(room, player.playerid, result);

  async function perform(action) {
    if (busy) return;
    setBusy(true);
    setMessage('');
    try {
      await action();
    } catch (error) {
      setMessage(error.message);
    } finally {
      setBusy(false);
      refresh();
    }
  }

  function play(location) {
    if (watch || movePending || result || turn !== symbol || board[location]) return;
    return perform(async () => {
      await saveMove({
        gameid: room.gameid,
        playerid: player.playerid,
        symbol,
        location,
        datesave: dateSave(),
      });
      setSavedTurn({ id: room.gameid, number: moves.length });
    });
  }

  function leave() {
    if (watch) return onHome();
    return perform(async () => {
      await leaveRoom(room.roomid, player.playerid);
      if (!room.gameid) onHome();
      else setLeft(true);
    });
  }

  function again() {
    if (watch || !result || room.readyPlayerId === player.playerid) return;
    return perform(() => requestRematch(room.roomid, player.playerid));
  }

  return {
    board,
    result,
    turn,
    symbol,
    scores,
    busy,
    movePending,
    message,
    quit,
    setQuit,
    left,
    play,
    again,
    leave,
  };
}
