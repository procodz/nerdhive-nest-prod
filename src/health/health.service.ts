import { Injectable } from '@nestjs/common';
import { InjectConnection } from '@nestjs/mongoose';
import { Connection } from 'mongoose';

@Injectable()
export class HealthService {
  constructor(@InjectConnection() private readonly connection: Connection) {}

  check() {
    return {
      status: 'ok',
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
      environment: process.env.NODE_ENV,
    };
  }

  async checkDatabase() {
    try {
      const state = this.connection.readyState; // Get connection state
      const isConnected = state === 1; // 1 = connected

      return {
        status: isConnected ? 'ok' : 'error',
        database: 'MongoDB',
        connected: isConnected,
        state: ['disconnected', 'connected', 'connecting', 'disconnecting'][
          state
        ],
      };
    } catch (error) {
      return {
        status: 'error',
        database: 'MongoDB',
        connected: false,
        error: error.message,
      };
    }
  }

  async checkRedis() {
    // TODO: Implement Redis health check when Redis module is added
    return {
      status: 'pending',
      database: 'Redis',
      message: 'Redis health check not implemented yet',
    };
  }
}
