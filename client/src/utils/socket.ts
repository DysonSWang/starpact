/**
 * Socket.io 客户端连接
 */

import { io, Socket } from 'socket.io-client';

const WS_URL = import.meta.env.VITE_WS_URL || 'ws://localhost:31742';

let socket: Socket | null = null;

export const connectSocket = (userId: string, relationshipId: string): Promise<Socket> => {
  return new Promise((resolve, reject) => {
    if (socket?.connected) {
      console.log('Socket 已连接，使用现有连接');
      // 重新加入房间
      socket.emit('join', { userId, relationshipId });
      resolve(socket);
      return;
    }

    socket = io(WS_URL, {
      transports: ['websocket', 'polling'],
      reconnection: true,
      reconnectionDelay: 1000,
      reconnectionAttempts: 5,
    });

    socket.on('connect', () => {
      console.log('✅ Socket 连接成功:', socket?.id);
      // 加入关系聊天室
      socket?.emit('join', { userId, relationshipId });
      resolve(socket!);
    });

    socket.on('connect_error', (error) => {
      console.error('❌ Socket 连接失败:', error.message);
      reject(error);
    });

    socket.on('disconnect', (reason) => {
      console.log('⚠️ Socket 断开:', reason);
    });

    socket.on('reconnect', (attemptNumber) => {
      console.log('🔄 Socket 重连成功，尝试次数:', attemptNumber);
      // 重连后重新加入房间
      socket?.emit('join', { userId, relationshipId });
    });
  });
};

export const disconnectSocket = () => {
  if (socket) {
    socket.disconnect();
    socket = null;
    console.log('Socket 已断开');
  }
};

export const getSocket = (): Socket | null => {
  return socket;
};

export const onNewMessage = (callback: (message: any) => void) => {
  if (socket) {
    socket.on('new_message', callback);
  }
};

export const offNewMessage = (callback: (message: any) => void) => {
  if (socket) {
    socket.off('new_message', callback);
  }
};

export const emitMessage = (relationshipId: string, message: any) => {
  if (socket) {
    socket.emit('send_message', { relationshipId, message });
  }
};

export default socket;
