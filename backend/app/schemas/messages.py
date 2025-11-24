from pydantic import BaseModel
from typing import Optional

class MoveMessage(BaseModel):
    type: str
    board: int
    cell: int

class ErrorMessage(BaseModel):
    type: str = "error"
    reason: Optional[str] = None

class StateMessage(BaseModel):
    type: str = "state"
    state: dict