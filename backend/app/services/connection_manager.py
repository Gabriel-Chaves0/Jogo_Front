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
    """
    def __init__(self):
        self.connections: Dict[WebSocket, str] = {}

    
    async def connect(self, websocket: WebSocket):
        if len(self.connections) >= 2:
            await websocket.accept()
            await websocket.close(code=1000, reason="room_full")
            return None
        
        assigned = "X" if "X" not in self.connections.values() else "O"
        self.connections[websocket] = assigned
        return assigned
    
    def disconnect(self, websocket: WebSocket):
        if websocket in self.connections:
            del self.connections[websocket]
    
    def symbol_of(self, websocket: WebSocket) -> Optional[str]:
        return self.connections.get(websocket)
    
    def all(self) -> Dict[str, WebSocket]:
        rev = {}
        for ws, s in self.connections.items():
            rev[s] = ws
        return rev