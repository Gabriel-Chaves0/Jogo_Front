import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";

export default function Login() {
  const [playerName, setPlayerName] = useState("");
  const navigate = useNavigate();

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (playerName.trim()) {
      // Salva o nome no localStorage para usar no jogo
      localStorage.setItem("playerName", playerName.trim());
      navigate("/game");
    }
  };

  return (
    <div className="game-container">
      <div className="game-header">
        <h1 className="game-title">🎮 Ultimate Tic-Tac-Toe</h1>
        <div className="instructions">
          Entre com seu nome para começar a jogar online
        </div>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="form-box">
          <div className="form-row">
            <label htmlFor="playerName">Seu nome:</label>
            <input
              type="text"
              id="playerName"
              value={playerName}
              onChange={(e) => setPlayerName(e.target.value)}
              placeholder="Digite seu nome"
              maxLength={20}
              required
            />
          </div>

          <div className="controls">
            <button type="submit" className="reset-btn">
              🚀 Entrar no Jogo
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
