import { io, Socket } from 'socket.io-client';

const SOCKET_URL = import.meta.env.VITE_API_URL 
  ? import.meta.env.VITE_API_URL.replace('/api', '') 
  : 'http://localhost:5000';

class SocketService {
  private socket: Socket | null = null;

  connect() {
    if (!this.socket) {
      this.socket = io(SOCKET_URL, {
        transports: ['websocket'],
        autoConnect: true,
      });

      this.socket.on('connect', () => {
        console.log('🔗 WebSocket connected');
      });

      this.socket.on('disconnect', () => {
        console.log('🔌 WebSocket disconnected');
      });
    }
    return this.socket;
  }

  joinQueue(businessId: string) {
    if (!this.socket) this.connect();
    this.socket?.emit('join_queue', businessId);
  }

  leaveQueue(businessId: string) {
    if (this.socket) {
      this.socket.emit('leave_queue', businessId);
    }
  }

  onQueueUpdate(callback: (data: any) => void) {
    if (!this.socket) this.connect();
    this.socket?.on('queue_update', callback);
  }

  offQueueUpdate() {
    if (this.socket) {
      this.socket.off('queue_update');
    }
  }
  
  onGlobalUpdate(callback: (data: any) => void) {
    if (!this.socket) this.connect();
    this.socket?.on('global_update', callback);
  }

  offGlobalUpdate() {
    if (this.socket) {
      this.socket.off('global_update');
    }
  }

  joinUser(userId: string) {
    if (!this.socket) this.connect();
    this.socket?.emit('join_user', userId);
  }

  leaveUser(userId: string) {
    if (this.socket) {
      this.socket.emit('leave_user', userId);
    }
  }

  onNotification(callback: (data: any) => void) {
    if (!this.socket) this.connect();
    this.socket?.on('notification', callback);
  }

  offNotification() {
    if (this.socket) {
      this.socket.off('notification');
    }
  }

  onBookingUpdate(callback: (data: any) => void) {
    if (!this.socket) this.connect();
    this.socket?.on('booking_update', callback);
  }

  offBookingUpdate() {
    if (this.socket) {
      this.socket.off('booking_update');
    }
  }
  
  disconnect() {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
    }
  }
  
  getSocket() {
    return this.socket;
  }
}

export const socketService = new SocketService();
