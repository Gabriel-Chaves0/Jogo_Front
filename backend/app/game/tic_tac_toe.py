from typing import List, Optional, Dict

class UltimateTicTacToe:
    def __init__(self, names: Optional[Dict[str, str]] = None):
        self.names = names or {"x": "Jogador X", "o": "Jogador O"}

        self.current_player = "X"
        self.big_board: List[Optional[str]] = [None] * 9
        self.small_boards: List[List[Optional[str]]] = [[None] * 9 for _ in range(9)]
        self.active_board: Optional[int] = None
        self.game_won: bool = False
        self.move_counts = {
            "X": [0]*9,
            "O": [0]*9
        }
    
    def to_dict(self) -> dict:
        return {
            "names": self.names,
            "current_player": self.current_player,
            "big_board": self.big_board,
            "small_boards": self.small_boards,
            "active_board": self.active_board,
            "game_won": self.game_won,
            "move_counts": self.move_counts,
        }
    
    def reset(self):
        self.current_player = "X"
        self.big_board = [None] * 9
        self.small_boards = [[None] * 9 for _ in range(9)]
        self.active_board = None
        self.game_won = False
        self.move_counts = {"X": [0] * 9, "O": [0] * 9}
    
    def _check_winner_array(self, arr: List[Optional[str]]) -> Optional[str]:
        wins = [
            (0,1,2),(3,4,5),(6,7,8), # Linhas
            (0,3,6),(1,4,7),(2,5,8), # Colunas
            (0,4,8),(2,4,6) # Diagonais
        ]
        for a,b,c in wins:
            if arr[a] and arr[a] == arr[b] and arr[a] == arr[c]:
                return arr[a]
            return None
    
    def check_small_board_winner(self, board_index: int) -> Optional[str]:
        board = self.small_boards[board_index]
        winner = self._check_winner_array(board)
        if winner:
            return winner
        if all(cell is not None for cell in board):
            return "DRAW"
        return None
    
    def check_big_board_winner(self) -> Optional[str]:
        wins = [
            (0,1,2),(3,4,5),(6,7,8),
            (0,3,6),(1,4,7),(2,5,8),
            (0,4,8),(2,4,6)
        ]
        for a,b,c in wins:
            for player in ("X","O"):
                okA = self.big_board[a] is not None and (self.big_board[a] == player or self.big_board[a] == "DRAW")
                okB = self.big_board[b] is not None and (self.big_board[b] == player or self.big_board[b] == "DRAW")
                okC = self.big_board[c] is not None and (self.big_board[c] == player or self.big_board[c] == "DRAW")
                if okA and okB and okC:
                    return player
        if all(cell is not None for cell in self.big_board):
            return "DRAW"
        return None
    
    def make_move(self, player: str, board_index: int, cell_index: int) -> dict:
        """
        Tenta aplicar uma jogada. Retorna um dicionário com keys:
        - ok: bool
        - reason: optional str com mensagem de erro
        - state: estado atual do jogo (se ok)
        """
        if self.game_won:
            return {"ok": False, "reason": "game_already_finished"}
        
        if player != self.current_player:
            return {"ok": False, "reason": "not_your_turn"}

        if not (0 <= board_index < 9 and 0 <= cell_index < 9):
            return {"ok": False, "reason": "invalid_index"}
        
        if self.big_board[board_index] is not None:
            return {"ok": False, "reason": "board_already_won"}


        if self.small_boards[board_index][cell_index] is not None:
            return {"ok": False, "reason": "cell_already_taken"}


        if self.active_board is not None and self.active_board != board_index:
            return {"ok": False, "reason": "board_not_active"}
        
        # aplica a jogada
        self.small_boards[board_index][cell_index] = player
        self.move_counts[player][board_index] += 1

        # checa small board
        result = self.check_small_board_winner(board_index)
        if result:
            self.big_board[board_index] = result


        # checa big board
        game_winner = self.check_big_board_winner()
        if game_winner:
            self.game_won = True


        # define next active board
        if self.big_board[cell_index] is None:
            self.active_board = cell_index
        else:
            self.active_board = None


        # alterna jogador somente se o jogo não acabou
        if not self.game_won:
            self.current_player = "O" if self.current_player == "X" else "X"


        return {"ok": True, "state": self.to_dict(), "winner": game_winner}