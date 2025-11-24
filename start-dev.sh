#!/bin/bash

# Script para iniciar o Ultimate Tic-Tac-Toe Multiplayer
# Execute com: ./start-dev.sh

echo "🎮 Iniciando Ultimate Tic-Tac-Toe Multiplayer..."

# Função para limpar processos ao sair
cleanup() {
    echo "🛑 Parando servidores..."
    kill $BACKEND_PID $FRONTEND_PID 2>/dev/null
    exit
}

# Intercepta Ctrl+C para limpeza
trap cleanup SIGINT

# Inicia o backend
echo "🚀 Iniciando backend (FastAPI)..."
cd backend
uv run uvicorn app.main:app --reload --host 0.0.0.0 --port 8000 &
BACKEND_PID=$!
cd ..

# Aguarda o backend inicializar
sleep 3

# Inicia o frontend
echo "⚛️ Iniciando frontend (React)..."
cd frontend
npm run dev &
FRONTEND_PID=$!
cd ..

echo "✅ Servidores iniciados!"
echo "📱 Frontend: http://localhost:5173"
echo "🌐 Backend: http://localhost:8000"
echo ""
echo "Pressione Ctrl+C para parar os servidores"

# Aguarda indefinidamente
wait