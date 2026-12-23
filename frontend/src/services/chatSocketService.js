import { io } from 'socket.io-client';
import { AUTH_TOKEN_KEY } from '../store/api/apiSlice';

const API_URL =
  import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const SOCKET_URL = API_URL
  .replace(/\/api\/?$/, '')
  .replace(/\/+$/, '');

export const createChatSocket = () => {
  const token = localStorage.getItem(AUTH_TOKEN_KEY);

  if (!token) {
    return null;
  }

  return io(SOCKET_URL, {
    auth: {
      token,
    },
    withCredentials: true,
    transports: ['websocket', 'polling'],
    reconnection: true,
    reconnectionAttempts: 5,
    reconnectionDelay: 1000,
  });
};

export default createChatSocket;