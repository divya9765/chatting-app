import { useEffect, useMemo, useState } from "react";

const emptyBoard = () => Array(9).fill(null);

function Square({ value, onClick, highlight }) {
  return (
    <button
      className={`w-16 h-16 sm:w-20 sm:h-20 text-3xl font-semibold border border-base-300 flex items-center justify-center rounded-lg hover:bg-base-200 transition ${
        highlight ? "bg-primary/10" : ""
      }`}
      onClick={onClick}
      disabled={!!value}
    >
      {value}
    </button>
  );
}

const lines = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 1, 2],
  [2, 4, 6],
];

function calculateWinner(squares) {
  const winLines = [
    [0, 1, 2],
    [3, 4, 5],
    [6, 7, 8],
    [0, 3, 6],
    [1, 4, 7],
    [2, 5, 8],
    [0, 4, 8],
    [2, 4, 6],
  ];
  for (const [a, b, c] of winLines) {
    if (squares[a] && squares[a] === squares[b] && squares[a] === squares[c]) {
      return { player: squares[a], line: [a, b, c] };
    }
  }
  return null;
}

function useLocalStorage(key, initial) {
  const [state, setState] = useState(() => {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : initial;
    } catch {
      return initial;
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(state));
    } catch {}
  }, [key, state]);

  return [state, setState];
}

export default function GamesPage() {
  const [board, setBoard] = useState(emptyBoard());
  const [xIsNext, setXIsNext] = useState(true);
  const [scores, setScores] = useLocalStorage("tictactoe_scores", { X: 0, O: 0, D: 0 });

  const winner = useMemo(() => calculateWinner(board), [board]);
  const isDraw = useMemo(() => !winner && board.every(Boolean), [board, winner]);

  const status = winner
    ? `Winner: ${winner.player}`
    : isDraw
    ? "Draw"
    : `Next player: ${xIsNext ? "X" : "O"}`;

  function handleClick(i) {
    if (board[i] || winner) return;
    const next = board.slice();
    next[i] = xIsNext ? "X" : "O";
    setBoard(next);
    setXIsNext(!xIsNext);
  }

  function reset() {
    setBoard(emptyBoard());
    setXIsNext(true);
  }

  function newRound() {
    if (winner) {
      setScores((s) => ({ ...s, [winner.player]: (s[winner.player] || 0) + 1 }));
    } else if (isDraw) {
      setScores((s) => ({ ...s, D: (s.D || 0) + 1 }));
    }
    reset();
  }

  return (
    <div className="min-h-[calc(100vh-4rem)] pt-20 px-4 flex flex-col items-center gap-6">
      <div className="text-center">
        <h1 className="text-2xl font-bold">Offline Games</h1>
        <p className="text-sm text-zinc-400">Play without internet. Your score is saved on this device.</p>
      </div>

      <div className="w-full max-w-md bg-base-300 rounded-xl p-4 flex flex-col items-center gap-4">
        <h2 className="text-lg font-semibold">Tic-Tac-Toe</h2>

        <div className="grid grid-cols-3 gap-2">
          {board.map((value, idx) => (
            <Square
              key={idx}
              value={value}
              onClick={() => handleClick(idx)}
              highlight={winner?.line?.includes(idx)}
            />)
          )}
        </div>

        <div className="flex items-center gap-3 mt-2">
          <span className="text-sm px-3 py-1 rounded bg-base-200 border">{status}</span>
          <button className="btn btn-xs" onClick={reset}>Reset</button>
          <button className="btn btn-xs btn-primary" onClick={newRound} disabled={!winner && !isDraw}>
            New Round
          </button>
        </div>

        <div className="mt-3 grid grid-cols-3 gap-2 text-center text-sm">
          <div className="p-2 bg-base-200 rounded">X Wins
            <div className="font-semibold">{scores.X}</div>
          </div>
          <div className="p-2 bg-base-200 rounded">Draws
            <div className="font-semibold">{scores.D}</div>
          </div>
          <div className="p-2 bg-base-200 rounded">O Wins
            <div className="font-semibold">{scores.O}</div>
          </div>
        </div>
      </div>

      <div className="opacity-80 text-xs">More offline mini-games can be added here later.</div>
    </div>
  );
}
