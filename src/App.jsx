return (
    <main className="page">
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
    </main>
  );