import { Server, Socket } from 'socket.io';
import { Message, JoinRoomPayload, SendMessagePayload } from '../types/chat';

// Armazenamento em memória (NÃO PERSISTE em disco)
const roomsMessages: Record<string, Message[]> = {};

// 24 horas em milissegundos
const MESSAGE_TTL_MS = 24 * 60 * 60 * 1000;

function cleanOldMessages(roomId: string) {
  const now = Date.now();
  if (!roomsMessages[roomId]) return;

  roomsMessages[roomId] = roomsMessages[roomId].filter(
    (m) => now - m.createdAt < MESSAGE_TTL_MS
  );

  // se sala ficou sem mensagem, você pode até deletar:
  if (roomsMessages[roomId].length === 0) {
    delete roomsMessages[roomId];
  }
}

export function setupChatSocket(io: Server) {
  io.on('connection', (socket: Socket) => {
    console.log('Novo cliente conectado:', socket.id);

    // Entrar em sala
    socket.on('join_room', (payload: JoinRoomPayload) => {
      const { roomId, nickname } = payload;

      if (!roomId || !nickname) {
        socket.emit('error_message', 'roomId e nickname são obrigatórios');
        return;
      }

      // salva dados simples no socket
      socket.data.nickname = nickname;
      socket.data.roomId = roomId;

      socket.join(roomId);

      // limpa mensagens antigas da sala
      cleanOldMessages(roomId);

      // manda histórico (se você quiser histórico curto)
      const messages = roomsMessages[roomId] || [];
      socket.emit('history', messages);

      console.log(`Socket ${socket.id} entrou na sala ${roomId} como ${nickname}`);
    });

    // Enviar mensagem
    socket.on('send_message', (payload: SendMessagePayload) => {
      const { roomId, text } = payload;
      const nickname: string = socket.data.nickname || 'Anônimo';

      if (!roomId || !text?.trim()) {
        return;
      }

      const msg: Message = {
        id: Math.random().toString(36).substring(2, 9),
        roomId,
        nickname,
        text: text.trim(),
        createdAt: Date.now(),
      };

      if (!roomsMessages[roomId]) {
        roomsMessages[roomId] = [];
      }

      roomsMessages[roomId].push(msg);

      // limpa mensagens com mais de 24h
      cleanOldMessages(roomId);

      // emite pra todo mundo na sala
      io.to(roomId).emit('new_message', msg);
    });

    socket.on('disconnect', () => {
      console.log('Cliente desconectado:', socket.id);
    });
  });
}
