import io from 'socket.io-client';

const SOCKET_URL = 'http://127.0.0.1:8000';

class EOCSocketService {
  socket = null;
  listeners = new Set();

  connect() {
    if (this.socket) return;
    
    this.socket = io(SOCKET_URL, {
      transports: ['websocket'],
      autoConnect: true,
      reconnection: true
    });

    this.socket.on('connect', () => {
      console.log('EOC Mobile linked to main WS Socket server.');
    });

    this.socket.on('crisis_update', (data) => {
      this.listeners.forEach(cb => cb('CRISIS_UPDATE', data));
    });

    this.socket.on('signal_update', (data) => {
      this.listeners.forEach(cb => cb('SIGNAL_UPDATE', data));
    });

    this.socket.on('trace_update', (data) => {
      this.listeners.forEach(cb => cb('TRACE_UPDATE', data));
    });
  }

  subscribe(callback) {
    this.listeners.add(callback);
    return () => this.listeners.delete(callback);
  }

  disconnect() {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
    }
  }
}

export const socketService = new EOCSocketService();
