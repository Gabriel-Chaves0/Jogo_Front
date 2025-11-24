# 🎮 Ultimate Tic-Tac-Toe Multiplayer

## 📋 Como executar o projeto

### Backend (FastAPI + WebSocket)

```bash
cd backend
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

### Frontend (React + Vite)

```bash
cd frontend
npm install  # primeira vez apenas
npm run dev
```

## 🌐 URLs de acesso

- **Frontend**: `http://localhost:5173`
- **Backend API**: `http://localhost:8000`
- **WebSocket**: `ws://localhost:8000/ws/game`

## 🎯 Como jogar

1. **Login**: Acesse `http://localhost:5173` e digite seu nome
2. **Multiplayer**: Abra outra aba/janela e faça login com outro nome
3. **Jogo**: O primeiro jogador será X, o segundo será O
4. **Regras**:
   - Jogue em uma célula para definir o próximo sub-tabuleiro
   - Vença sub-tabuleiros para conquistar o tabuleiro maior
   - Empates em sub-tabuleiros valem para ambos os jogadores
   - Vence quem conquistar 3 sub-tabuleiros alinhados

## 🏗️ Arquitetura

### Backend (Python)

- **FastAPI**: Framework web moderno e rápido
- **WebSocket**: Comunicação em tempo real entre jogadores
- **Gerenciador de conexões**: Controla as sessões dos jogadores
- **Lógica do jogo**: Ultimate Tic-Tac-Toe completa

### Frontend (React + TypeScript)

- **React Router**: Navegação entre login e jogo
- **WebSocket Service**: Cliente WebSocket para comunicação
- **Componentes**:
  - `Login`: Tela de entrada com nome do jogador
  - `Game`: Interface principal do jogo
- **CSS**: Tema escuro moderno com animações

## 📁 Estrutura de arquivos

```yaml
├── backend/
│   ├── app/
│   │   ├── main.py              # Servidor FastAPI
│   │   ├── game/
│   │   │   └── tic_tac_toe.py   # Lógica do jogo
│   │   └── services/
│   │       └── connection_manager.py # Gerenciamento WebSocket
│   └── pyproject.toml
└── frontend/
    ├── src/
    │   ├── components/
    │   │   ├── Login.tsx        # Tela de login
    │   │   └── Game.tsx         # Interface do jogo
    │   ├── services/
    │   │   └── websocket.ts     # Cliente WebSocket
    │   ├── App.tsx              # Roteamento
    │   └── index.css            # Estilos globais
    └── package.json
```

## 🔧 Recursos implementados

- ✅ **Multiplayer em tempo real** via WebSocket
- ✅ **Reconexão automática** em caso de perda de conexão
- ✅ **Interface responsiva** com tema escuro
- ✅ **Animações SVG** para X e O
- ✅ **Estatísticas em tempo real** por sub-tabuleiro
- ✅ **Modal de vitória** com estatísticas da partida
- ✅ **Indicador de status** da conexão
- ✅ **Validação completa** de jogadas
- ✅ **Tratamento de erros** com mensagens amigáveis

## 🏆 Créditos

Desenvolvido por **Gabriel Chaves** e **Lucas Brito** como projeto de aprimoramento do jogo da velha.
