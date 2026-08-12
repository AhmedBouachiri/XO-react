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

function hashPassword(password) {
  let hash = 0;
  for (let i = 0; i < password.length; i++) {
    hash = (hash << 5) - hash + password.charCodeAt(i);
    hash |= 0;
  }
  return `h${hash}`;
}

function loadUsers() {
  const saved = localStorage.getItem('xo-users');
  return saved ? JSON.parse(saved) : {};
}

function saveUsers(users) {
  localStorage.setItem('xo-users', JSON.stringify(users));
}

function LoginScreen({ onLogin }) {
  const [mode, setMode] = useState('login'); // 'login' | 'signup'
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  function handleSubmit(e) {
    e.preventDefault();
    setError('');

    const trimmedUser = username.trim();
    if (!trimmedUser || !password) {
      setError('Enter a username and password.');
      return;
    }

    const users = loadUsers();

    if (mode === 'signup') {
      if (users[trimmedUser]) {
        setError('That username is already taken.');
        return;
      }
      users[trimmedUser] = hashPassword(password);
      saveUsers(users);
      onLogin(trimmedUser);
    } else {
      const stored = users[trimmedUser];
      if (!stored || stored !== hashPassword(password)) {
        setError('Incorrect username or password.');
        return;
      }
      onLogin(trimmedUser);
    }
  }

  return (
    <main className="page">
      <div className="login-panel">
        <header className="panel-header">
          <h1>Tic Tac Toe</h1>
          <p className="subtitle">
            {mode === 'login' ? 'Log in to keep track of your games.' : 'Create an account to get started.'}
          </p>
        </header>

        <form className="login-form" onSubmit={handleSubmit}>
          <label className="field">
            <span>Username</span>
            <input
              type="text"
              value={username}
              onChange={e => setUsername(e.target.value)}
              autoComplete="username"
              autoFocus
            />
          </label>

          <label className="field">
            <span>Password</span>
            <input
              type="password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
            />
          </label>

          {error && <p className="login-error">{error}</p>}

          <button type="submit" className="reset-btn login-submit">
            {mode === 'login' ? 'Log in' : 'Sign up'}
          </button>
        </form>

        <button
          type="button"
          className="mode-toggle"
          onClick={() => { setMode(mode === 'login' ? 'signup' : 'login'); setError(''); }}
        >
          {mode === 'login' ? "Don't have an account? Sign up" : 'Already have an account? Log in'}
        </button>
      </div>
    </main>
  );
}

function Game({ username, onLogout }) {
  const [board, setBoard] = useState(Array(9).fill(null));
  const [currentPlayer, setCurrentPlayer] = useState('X');
  const [winner, setWinner] = useState(null);

  const scoresKey = `xo-scores-${username}`;
  const historyKey = `xo-history-${username}`;

  const [scores, setScores] = useState(() => {
    const saved = localStorage.getItem(scoresKey);
    return saved ? JSON.parse(saved) : { X: 0, O: 0, draw: 0 };
  });

  const [history, setHistory] = useState(() => {
    const saved = localStorage.getItem(historyKey);
    return saved ? JSON.parse(saved) : [];
  });

  useEffect(() => {
    localStorage.setItem(scoresKey, JSON.stringify(scores));
  }, [scores, scoresKey]);

  useEffect(() => {
    localStorage.setItem(historyKey, JSON.stringify(history));
  }, [history, historyKey]);

  function handleClick(i) {
    if (board[i] || winner) return;

    const newBoard = [...board];
    newBoard[i] = currentPlayer;
    setBoard(newBoard);

    const result = checkWinner(newBoard);
    if (result) {
      setWinner(result);
      setScores(prev => ({ ...prev, [result]: prev[result] + 1 }));

      const record = {
        id: Date.now(),
        board: newBoard,
        winner: result,
        playedAt: new Date().toLocaleString(),
      };
      setHistory(prev => [record, ...prev]);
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
          <header className="panel-header game-header">
            <div>
              <h1>Tic Tac Toe</h1>
              <p className="subtitle">Signed in as {username}</p>
            </div>
            <button className="logout-btn" onClick={onLogout}>Log out</button>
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

export default function App() {
  const [currentUser, setCurrentUser] = useState(() => {
    return localStorage.getItem('xo-current-user') || null;
  });

  function handleLogin(username) {
    localStorage.setItem('xo-current-user', username);
    setCurrentUser(username);
  }

  function handleLogout() {
    localStorage.removeItem('xo-current-user');
    setCurrentUser(null);
  }

  if (!currentUser) {
    return <LoginScreen onLogin={handleLogin} />;
  }

  return <Game username={currentUser} onLogout={handleLogout} />;
}