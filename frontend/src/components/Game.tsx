import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { gameWebSocket, type GameState } from "../services/websocket";

type ConnectionStatus = "connecting" | "connected" | "disconnected";

export default function Game() {
  const navigate = useNavigate();
  const [gameState, setGameState] = useState<GameState | null>(null);
  const [assignedPlayer, setAssignedPlayer] = useState<string>("");
  const [error, setError] = useState<string>("");
  const [winner, setWinner] = useState<string | null>(null);
  const [connectionStatus, setConnectionStatus] =
    useState<ConnectionStatus>("disconnected");
  const [showModal, setShowModal] = useState(false);
  const [playerName] = useState(
    () => localStorage.getItem("playerName") || "Jogador"
  );

  useEffect(() => {
    // Redireciona para login se não tiver nome
    if (!playerName) {
      navigate("/login");
      return;
    }

    // Configura callbacks do websocket
    gameWebSocket.onStateUpdate = (
      state: GameState,
      gameWinner?: string | null
    ) => {
      setGameState(state);
      if (gameWinner) {
        setWinner(gameWinner);
        setShowModal(true);
      } else {
        setWinner(null);
        setShowModal(false);
      }
    };

    gameWebSocket.onPlayerAssigned = (player: string) => {
      setAssignedPlayer(player);
      // Envia o nome do jogador após ser atribuído
      gameWebSocket.sendPlayerName(playerName);
    };

    gameWebSocket.onError = (errorMsg: string) => {
      setError(errorMsg);
      setTimeout(() => setError(""), 5000);
    };

    gameWebSocket.onConnectionChange = (status: ConnectionStatus) => {
      setConnectionStatus(status);
    };

    // Conecta ao websocket
    gameWebSocket.connect();

    return () => {
      gameWebSocket.disconnect();
    };
  }, [navigate, playerName]);

  const handleCellClick = (boardIndex: number, cellIndex: number) => {
    if (
      !gameState ||
      gameState.game_won ||
      assignedPlayer !== gameState.current_player
    ) {
      return;
    }

    gameWebSocket.sendMove(boardIndex, cellIndex);
  };

  const handleReset = () => {
    gameWebSocket.sendReset();
    setShowModal(false);
  };

  const createCellSvg = (player: string) => {
    if (player === "X") {
      return (
        <svg viewBox="0 0 36 36">
          <line x1="8" y1="8" x2="28" y2="28" strokeDashoffset="42" />
          <line x1="28" y1="8" x2="8" y2="28" strokeDashoffset="42" />
        </svg>
      );
    } else {
      return (
        <svg viewBox="0 0 36 36">
          <circle cx="18" cy="18" r="12" strokeDashoffset="150" />
        </svg>
      );
    }
  };

  const getPlayerName = (player: string) => {
    if (!gameState) return player;

    if (player === assignedPlayer) {
      return playerName;
    } else {
      // Retorna o nome real do oponente do estado do jogo
      const opponentSymbol = assignedPlayer === "X" ? "O" : "X";
      if (opponentSymbol === "X") {
        return gameState.names.x;
      } else {
        return gameState.names.o;
      }
    }
  };

  const renderConnectionStatus = () => {
    let statusText = "";
    let statusClass = "";

    switch (connectionStatus) {
      case "connecting":
        statusText = "Conectando...";
        statusClass = "connecting";
        break;
      case "connected":
        statusText = "Conectado";
        statusClass = "connected";
        break;
      case "disconnected":
        statusText = "Desconectado";
        statusClass = "disconnected";
        break;
    }

    return (
      <div className="connection-status">
        <span className={`status-indicator ${statusClass}`}></span>
        {statusText}
      </div>
    );
  };

  const renderVictoryModal = () => {
    if (!showModal || !winner) return null;

    const winnerName =
      winner === "DRAW"
        ? "Empate!"
        : winner === assignedPlayer
        ? "Você venceu!"
        : "Você perdeu!";

    const titleClass =
      winner === "DRAW"
        ? "winner-draw"
        : winner === assignedPlayer
        ? "winner-" + assignedPlayer.toLowerCase()
        : "winner-" + (assignedPlayer === "X" ? "o" : "x");

    const messageClass =
      winner === "DRAW"
        ? "winner-draw"
        : winner === assignedPlayer
        ? "winner-" + assignedPlayer.toLowerCase()
        : "winner-" + (assignedPlayer === "X" ? "o" : "x");

    return (
      <div className="modal active">
        <div className="modal-content">
          <h2 className={titleClass}>
            {winner === "DRAW" ? "🤝" : winner === assignedPlayer ? "🏆" : "😔"}{" "}
            {winnerName}
          </h2>
          <div className={`modal-message ${messageClass}`}>
            {winner === "DRAW"
              ? "O jogo terminou empatado!"
              : winner === assignedPlayer
              ? "Parabéns! Você conquistou o Ultimate Tic-Tac-Toe!"
              : "Não foi dessa vez. Tente novamente!"}
          </div>

          {gameState && (
            <div className="modal-stats">
              <h3>Estatísticas da Partida:</h3>
              <ul className="stats-list">
                {gameState.move_counts.X.map((count, index) => (
                  <li key={index} className="stats-item">
                    Sub-tabuleiro {index + 1}: X = {count}, O ={" "}
                    {gameState.move_counts.O[index]}
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="modal-buttons">
            <button className="modal-btn primary" onClick={handleReset}>
              🔄 Jogar Novamente
            </button>
            <button
              className="modal-btn secondary"
              onClick={() => navigate("/login")}
            >
              🚪 Sair
            </button>
          </div>
        </div>
      </div>
    );
  };

  if (!gameState) {
    return (
      <div className="game-container">
        <div className="game-header">
          <h1 className="game-title">🎮 Ultimate Tic-Tac-Toe</h1>
          <div className="game-status">{renderConnectionStatus()}</div>
        </div>
        <div className="instructions">
          {connectionStatus === "connecting" && "Conectando ao servidor..."}
          {connectionStatus === "connected" && "Aguardando outro jogador..."}
          {connectionStatus === "disconnected" &&
            "Desconectado do servidor. Tentando reconectar..."}
        </div>
        {error && (
          <div className="winner-message" style={{ color: "#ef4444" }}>
            ❌ {error}
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="game-container">
      <div className="game-header">
        <h1 className="game-title">🎮 Ultimate Tic-Tac-Toe</h1>
        <div className="game-status">
          <div>
            Jogador atual:{" "}
            <span className="current-player">
              {getPlayerName(gameState.current_player)}
            </span>{" "}
            ({gameState.current_player}){renderConnectionStatus()}
          </div>

          <div className="players-inline">
            <div className="pill">X — {gameState.names.x}</div>
            <div className="pill">O — {gameState.names.o}</div>
          </div>
        </div>

        <div className="instructions">
          {assignedPlayer === gameState.current_player
            ? "🎯 Sua vez! Clique em uma célula para jogar."
            : "⏳ Aguarde o oponente jogar."}
        </div>
      </div>

      {error && (
        <div className="winner-message" style={{ color: "#ef4444" }}>
          ❌ {error}
        </div>
      )}

      <div className="main-grid">
        <div className="board-col">
          <div className="big-board">
            {gameState.small_boards.map((smallBoard, boardIndex) => (
              <div
                key={boardIndex}
                className={`small-board ${
                  gameState.big_board[boardIndex] ? "won" : ""
                } ${
                  gameState.active_board === null ||
                  gameState.active_board === boardIndex
                    ? gameState.big_board[boardIndex]
                      ? ""
                      : "active"
                    : ""
                }`}
                data-winner={
                  gameState.big_board[boardIndex] === "DRAW"
                    ? "X·O"
                    : gameState.big_board[boardIndex]
                }
              >
                {smallBoard.map((cell, cellIndex) => (
                  <button
                    key={cellIndex}
                    className={`cell ${cell ? cell.toLowerCase() : ""}`}
                    disabled={
                      gameState.game_won ||
                      gameState.big_board[boardIndex] !== null ||
                      cell !== null ||
                      assignedPlayer !== gameState.current_player ||
                      (gameState.active_board !== null &&
                        gameState.active_board !== boardIndex)
                    }
                    onClick={() => handleCellClick(boardIndex, cellIndex)}
                  >
                    {cell && createCellSvg(cell)}
                  </button>
                ))}
              </div>
            ))}
          </div>
        </div>

        <div className="sidebar-col">
          <div className="stats-card">
            <h3 className="section-title">📊 Estatísticas</h3>
            <table className="stats-table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>X</th>
                  <th>O</th>
                </tr>
              </thead>
              <tbody>
                {gameState.move_counts.X.map((xCount, index) => (
                  <tr key={index}>
                    <td>{index + 1}</td>
                    <td className="cell-x">{xCount}</td>
                    <td className="cell-o">{gameState.move_counts.O[index]}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <div className="controls">
        <button className="reset-btn" onClick={handleReset}>
          🔄 Reiniciar Jogo
        </button>
        <button
          className="reset-btn"
          onClick={() => navigate("/login")}
          style={{ marginLeft: "10px" }}
        >
          🚪 Sair
        </button>
      </div>

      {renderVictoryModal()}
    </div>
  );
}
