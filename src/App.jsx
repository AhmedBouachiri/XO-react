import { useState, useEffect } from 'react';
import './App.css';

const WIN_LINES = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8],
  [0, 3, 6], [1, 4, 7], [2, 5, 8],
  [0, 4, 8], [2, 4, 6],
];

function checkWinner(board) {
  for (const [a, b, c] of WIN_LINES) {
    if (board[a] && board[a] === board[b] && board[a] === board[c]) {
      return board[a];
    }
  }
  if (board.every(cell => cell)) return 'draw';
  return null;
}

export default function App() {
  const [board, setBoard] = useState(Array(9).fill(null));
  const [currentPlayer, setCurrentPlayer] = useState('X');
  const [winner, setWinner] = useState(null);
  const [scores, setScores] = useState({ X: 0, O: 0, draw: 0 });

  // Load past games from localStorage once, when the app first mounts
  const [history, setHistory] = useState(() => {
    const saved = localStorage.getItem('xo-history');
    return saved ? JSON.parse(saved) : [];
  });

  // Whenever history changes, save it back to localStorage automatically
  useEffect(() => {
    localStorage.setItem('xo-history', JSON.stringify(history));
  }, [history]);

  function handleClick(i) {
    if (board[i] || winner) return;

    const newBoard = [...board];
    newBoard[i] = currentPlayer;
    setBoard(newBoard);

    const result = checkWinner(newBoard);
    if (result) {
      setWinner(result);
      setScores(prev => ({ ...prev, [result]: prev[result] + 1 }));

      // Record this finished game into history
      const record = {
        id: Date.now(),
        board: newBoard,
        winner: result,
        playedAt: new Date().toLocaleString(),
      };
      setHistory(prev => [record, ...prev]); // newest first
    } else {
      setCurrentPlayer(currentPlayer === 'X' ? 'O' : 'X');
    }
  }

  function resetBoard() {
    setBoard(Array(9).fill(null));
    setCurrentPlayer('X');
    setWinner(null);
  }

  function clearHistory() {
    setHistory([]);
  }

  const statusText = winner
    ? winner === 'draw' ? "It's a draw!" : `${winner} wins!`
    : `${currentPlayer}'s turn`;

  return (
    <main className="page">
      <div className="layout">
        <div className="panel">
          <header className="panel-header">
            <h1>Tic Tac Toe</h1>
            <p className="subtitle">Take turns. First to three wins.</p>
          </header>

          <div className={`turn-badge ${currentPlayer === 'O' ? 'o-turn' : ''}`}>
            <span className="turn-dot"></span>
            <span>{statusText}</span>
          </div>

          <div className="grid" data-turn={currentPlayer.toLowerCase()}>
            {board.map((value, i) => (
              <button
                key={i}
                className={`cell ${value ? value.toLowerCase() : ''}`}
                onClick={() => handleClick(i)}
                disabled={!!value || !!winner}
              >
                {value}
              </button>
            ))}
          </div>

          <div className="scoreboard">
            <div className="score-item">
              <span className="score-label">X</span>
              <span className="score-value">{scores.X}</span>
            </div>
            <div className="score-item">
              <span className="score-label">Draws</span>
              <span className="score-value">{scores.draw}</span>
            </div>
            <div className="score-item">
              <span className="score-label">O</span>
              <span className="score-value">{scores.O}</span>
            </div>
          </div>

          <button className="reset-btn" onClick={resetBoard}>New Game</button>
        </div>

        <aside className="history-panel">
          <div className="history-header">
            <h2>History</h2>
            {history.length > 0 && (
              <button className="clear-btn" onClick={clearHistory}>Clear</button>
            )}
          </div>

          {history.length === 0 ? (
            <p className="history-empty">Finished games will show up here.</p>
          ) : (
            <ul className="history-list">
              {history.map(game => (
                <li key={game.id} className="history-item">
                  <div className="mini-grid">
                    {game.board.map((v, i) => (
                      <span key={i} className={`mini-cell ${v ? v.toLowerCase() : ''}`}>
                        {v}
                      </span>
                    ))}
                  </div>
                  <div className="history-meta">
                    <span className="history-result">
                      {game.winner === 'draw' ? 'Draw' : `${game.winner} won`}
                    </span>
                    <span className="history-date">{game.playedAt}</span>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </aside>
      </div>
    </main>
  );
}