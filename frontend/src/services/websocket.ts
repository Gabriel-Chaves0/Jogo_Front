import contants from "../constants";

export type GameState = {
  names: { x: string; o: string };
  current_player: string;
  big_board: (string | null)[];
  small_boards: (string | null)[][];
  active_board: number | null;
  game_won: boolean;
  move_counts: { X: number[]; O: number[] };
};

export type WSMessage =
  | { type: "welcome"; assigned: string; state: GameState }
  | { type: "state"; state: GameState; winner?: string | null }
  | { type: "error"; reason: string };

export type WSCommand =
  | { type: "move"; board: number; cell: number }
  | { type: "reset" }
  | { type: "set_name"; name: string };

export class GameWebSocketService {
  private ws: WebSocket | null = null;
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 5;
  private reconnectInterval = 3000;
  private reconnectTimer: number | null = null;

  public onStateUpdate: (state: GameState, winner?: string | null) => void =
    () => {};
  public onPlayerAssigned: (player: string) => void = () => {};
  public onError: (error: string) => void = () => {};
  public onConnectionChange: (
    status: "connecting" | "connected" | "disconnected"
  ) => void = () => {};

  connect(url: string = `${contants.WEBSOCKET_URL}/ws/game`) {
    if (this.ws?.readyState === WebSocket.OPEN) {
      return;
    }

    this.onConnectionChange("connecting");

    try {
      this.ws = new WebSocket(url);
      this.setupEventHandlers();
    } catch {
      this.onError("Erro ao conectar com o servidor");
      this.onConnectionChange("disconnected");
      this.scheduleReconnect(url);
    }
  }

  private setupEventHandlers() {
    if (!this.ws) return;

    this.ws.onopen = () => {
      this.reconnectAttempts = 0;
      this.onConnectionChange("connected");
      if (this.reconnectTimer) {
        clearTimeout(this.reconnectTimer);
        this.reconnectTimer = null;
      }
    };

    this.ws.onmessage = (event) => {
      try {
        const message: WSMessage = JSON.parse(event.data);
        this.handleMessage(message);
      } catch {
        this.onError("Erro ao processar mensagem do servidor");
      }
    };

    this.ws.onclose = () => {
      this.onConnectionChange("disconnected");
      this.scheduleReconnect();
    };

    this.ws.onerror = () => {
      this.onError("Erro de conexão com o servidor");
      this.onConnectionChange("disconnected");
    };
  }

  private handleMessage(message: WSMessage) {
    switch (message.type) {
      case "welcome":
        this.onPlayerAssigned(message.assigned);
        this.onStateUpdate(message.state);
        break;
      case "state":
        this.onStateUpdate(message.state, message.winner);
        break;
      case "error":
        this.onError(this.translateError(message.reason));
        break;
    }
  }

  private translateError(reason: string): string {
    const translations: Record<string, string> = {
      room_full: "Sala está cheia (máximo 2 jogadores)",
      invalid_json: "Erro no formato da mensagem",
      unknown_player: "Jogador não reconhecido",
      game_already_finished: "Jogo já terminou",
      not_your_turn: "Não é sua vez de jogar",
      invalid_index: "Posição inválida",
      board_already_won: "Sub-tabuleiro já foi vencido",
      cell_already_taken: "Célula já ocupada",
      board_not_active: "Sub-tabuleiro não está ativo",
      unknown_message_type: "Tipo de mensagem desconhecido",
      server_error: "Erro interno do servidor",
    };
    return translations[reason] || reason;
  }

  private scheduleReconnect(url?: string) {
    if (this.reconnectAttempts >= this.maxReconnectAttempts) {
      this.onError("Não foi possível conectar após várias tentativas");
      return;
    }

    this.reconnectTimer = window.setTimeout(() => {
      this.reconnectAttempts++;
      this.connect(url);
    }, this.reconnectInterval);
  }

  sendMove(board: number, cell: number) {
    this.send({ type: "move", board, cell });
  }

  sendReset() {
    this.send({ type: "reset" });
  }

  sendPlayerName(name: string) {
    this.send({ type: "set_name", name });
  }

  private send(command: WSCommand) {
    if (this.ws?.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify(command));
    } else {
      this.onError("Conexão não está ativa");
    }
  }

  disconnect() {
    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }
    if (this.ws) {
      this.ws.close();
      this.ws = null;
    }
  }

  get isConnected(): boolean {
    return this.ws?.readyState === WebSocket.OPEN;
  }
}

export const gameWebSocket = new GameWebSocketService();
