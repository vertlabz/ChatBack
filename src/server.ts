import express from 'express';
import http from 'http';
import cors from 'cors';
import { Server } from 'socket.io';
import dotenv from 'dotenv';
import { setupChatSocket } from './sockets/chatSocket';

dotenv.config();

const app = express();

// Porta padrão 4000 (pra não brigar com Next na 3000)
const PORT = process.env.PORT || 4000;

app.use(express.json());
app.use(
  cors({
    origin: '*', // em produção, troca pelo seu domínio front
  })
);

// Rota simples pra teste
app.get('/health', (_req, res) => {
  res.json({ status: 'ok', message: 'Chat backend rodando 🚀' });
});

// Rota pra criar sala (gera um id aleatório)
app.post('/rooms', (_req, res) => {
  const roomId = Math.random().toString(36).substring(2, 8); // ex: "abc123"
  res.json({ roomId });
});

// Cria servidor HTTP e integra com socket.io
const httpServer = http.createServer(app);

const io = new Server(httpServer, {
  cors: {
    origin: '*', // em produção, troca pelo seu domínio front
  },
});

// Configura eventos do chat
setupChatSocket(io);

httpServer.listen(PORT, () => {
  console.log(`🚀 Servidor de chat rodando na porta ${PORT}`);
});
