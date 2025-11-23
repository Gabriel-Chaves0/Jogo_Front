from fastapi import WebSocket
from typing import Dict, Optional

class ConnectionManager:
    """
    Gerencia conexões WebSocket para o jogo Ultimate Tic-Tac-Toe multiplayer.
    
    Esta classe é responsável por controlar as conexões ativas dos jogadores,
    limitando a sala a no máximo 2 jogadores simultâneos e facilitando a
    comunicação entre eles através de broadcasting de mensagens.
    
    Attributes:
        connections (Dict[WebSocket, str]): Dicionario das conexões WebSocket ativas.
        player_names (Dict[str, str]): Dicionario com os nomes dos jogadores por símbolo.
    """
    def __init__(self):
        self.connections: Dict[WebSocket, str] = {}
        self.player_names: Dict[str, str] = {}

    
    async def connect(self, websocket: WebSocket):
        if len(self.connections) >= 2:
            return None
        
        await websocket.accept()
        assigned = "X" if "X" not in self.connections.values() else "O"
        self.connections[websocket] = assigned
        
        # Inicializa com nome padrão
        self.player_names[assigned] = f"Jogador {assigned}"
            
        return assigned
    
    def disconnect(self, websocket: WebSocket):
        if websocket in self.connections:
            symbol = self.connections[websocket]
            del self.connections[websocket]
            # Remove o nome do jogador também
            if symbol in self.player_names:
                del self.player_names[symbol]
    
    def symbol_of(self, websocket: WebSocket) -> Optional[str]:
        return self.connections.get(websocket)
    
    def all(self) -> Dict[str, WebSocket]:
        rev = {}
        for ws, s in self.connections.items():
            rev[s] = ws
        return rev
    
    def get_player_names(self) -> Dict[str, str]:
        """Retorna os nomes dos jogadores por símbolo"""
        return self.player_names.copy()