import { Server as SocketIOServer, Socket } from 'socket.io';
import { Server as HTTPServer } from 'http';

export class SocketService {
  private static io: SocketIOServer | null = null;

  static init(server: HTTPServer): SocketIOServer {
    this.io = new SocketIOServer(server, {
      cors: {
        origin: '*',
        methods: ['GET', 'POST'],
      },
    });

    this.io.on('connection', (socket: Socket) => {
      // Join user room for targeted notifications
      socket.on('join', (userId: string) => {
        socket.join(`user_${userId}`);
      });

      socket.on('disconnect', () => {
        // Handle disconnect silently
      });
    });

    return this.io;
  }

  static getIO(): SocketIOServer {
    if (!this.io) {
      throw new Error('Socket.IO not initialized');
    }
    return this.io;
  }

  /**
   * Emit real-time notification to a specific user
   */
  static sendNotificationToUser(userId: string, data: any): void {
    if (this.io) {
      this.io.to(`user_${userId}`).emit('notification', data);
    }
  }

  /**
   * Emit real-time notification to all admin sockets
   */
  static sendNotificationToAdmins(data: any): void {
    if (this.io) {
      this.io.emit('admin_notification', data);
    }
  }
}
