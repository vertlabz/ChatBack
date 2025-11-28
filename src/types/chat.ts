export type Message = {
  id: string;
  roomId: string;
  nickname: string;
  text: string;
  createdAt: number; // timestamp
};

export type JoinRoomPayload = {
  roomId: string;
  nickname: string;
};

export type SendMessagePayload = {
  roomId: string;
  text: string;
};
