import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class HealthService {
  constructor(private readonly prisma: PrismaService) {}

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
      // Test database connection with a simple query
      await this.prisma.$queryRaw`SELECT 1`;

      return {
        status: 'ok',
        database: 'PostgreSQL',
        connected: true,
      };
    } catch (error) {
      return {
        status: 'error',
        database: 'PostgreSQL',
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
