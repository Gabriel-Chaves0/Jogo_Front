from fastapi import FastAPI, WebSocket, WebSocketDisconnect

from app.services.connection_manager import ConnectionManager
from app.game.tic_tac_toe import UltimateTicTacToe

import json

app = FastAPI()
manager = ConnectionManager()
game = UltimateTicTacToe()

@app.websocket("/ws/game")
async def websocket_endpoint(websocket: WebSocket):
    
    assigned = await manager.connect(websocket)

    if not assigned:
        await websocket.send_json({"type": "error", "reason": "room_full"})
        await websocket.close()
        return
    
    await websocket.send_json({"type": "welcome", "assigned": assigned, "state": game.to_dict()})
    try:
        while True:
            raw = await websocket.receive_text()
            try:
                payload = json.loads(raw)

            except json.JSONDecodeError:
                await websocket.send_json({"type": "error", "reason": "invalid_json"})
                continue

            if payload.get("type") == "move":
                player = manager.symbol_of(websocket)
                if not player:
                    await websocket.send_json({"type": "error", "reason": "unknown_player"})
                    continue
                board = payload.get("board")
                cell = payload.get("cell")
                res = game.make_move(player, int(board), int(cell))
                if not res.get("ok"):
                    await websocket.send_json({"type": "error", "reason": res.get("reason")})
                    continue

                state_msg = {"type": "state", "state": game.to_dict(), "winner": res.get("winner")}
                for conn in manager.all().values():
                    try:
                        await conn.send_json(state_msg)
                    except Exception:
                        pass
            elif payload.get("type") == "set_name":
                player = manager.symbol_of(websocket)
                if not player:
                    await websocket.send_json({"type": "error", "reason": "unknown_player"})
                    continue
                
                player_name = payload.get("name")
                if player_name:
                    manager.player_names[player] = player_name
                    # Atualiza os nomes no jogo
                    player_names = manager.get_player_names()
                    game.names = {"x": player_names.get("X", "Jogador X"), "o": player_names.get("O", "Jogador O")}
                    
                    # Notifica todos os jogadores sobre a atualização
                    state_msg = {"type": "state", "state": game.to_dict()}
                    for conn in manager.all().values():
                        try:
                            await conn.send_json(state_msg)
                        except Exception:
                            pass
            elif payload.get("type") == "reset":
                game.reset()
                for conn in manager.all().values():
                    try:
                        await conn.send_json({"type": "state", "state": game.to_dict()})
                    except Exception:
                        pass
            
            else:
                await websocket.send_json({"type": "error", "reason": "unknown_message_type"})
    except WebSocketDisconnect:
        manager.disconnect(websocket)
    except Exception as e:
        # tenta notificar e remover
        try:
            await websocket.send_json({"type": "error", "reason": "server_error"})
        except Exception:
            pass
        manager.disconnect(websocket)
