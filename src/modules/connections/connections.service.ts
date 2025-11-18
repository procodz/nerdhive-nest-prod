import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ConflictException,
} from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { Connection } from '@prisma/client';
import {
  SendConnectionRequestDto,
  RespondConnectionDto,
} from './dto/connection.dto';
import { ConnectionStatus } from '../../common/enums';

@Injectable()
export class ConnectionsService {
  constructor(private prisma: PrismaService) {}

  async sendRequest(
    fromUserId: string,
    sendRequestDto: SendConnectionRequestDto,
  ): Promise<Connection> {
    const { toUserId, message } = sendRequestDto;

    // Check if connection already exists
    const existingConnection = await this.prisma.connection.findFirst({
      where: {
        OR: [
          { fromUserId, toUserId },
          { fromUserId: toUserId, toUserId: fromUserId },
        ],
      },
    });

    if (existingConnection) {
      if (existingConnection.status === ConnectionStatus.PENDING) {
        throw new ConflictException('Connection request already pending');
      }
      if (existingConnection.status === ConnectionStatus.ACCEPTED) {
        throw new ConflictException('Already connected with this user');
      }
      if (existingConnection.status === ConnectionStatus.REJECTED) {
        // Allow sending request again after rejection
        return this.prisma.connection.update({
          where: { id: existingConnection.id },
          data: {
            status: ConnectionStatus.PENDING,
            message,
            respondedAt: null,
          },
        });
      }
    }

    // Create new connection request
    return this.prisma.connection.create({
      data: {
        fromUserId,
        toUserId,
        message,
        status: ConnectionStatus.PENDING,
      },
    });
  }

  async respondToRequest(
    requestId: string,
    userId: string,
    respondDto: RespondConnectionDto,
  ): Promise<Connection> {
    const connection = await this.prisma.connection.findUnique({
      where: { id: requestId },
    });

    if (!connection) {
      throw new NotFoundException('Connection request not found');
    }

    // Check if user is the receiver
    if (connection.toUserId !== userId) {
      throw new BadRequestException(
        'You can only respond to requests sent to you',
      );
    }

    // Check if request is still pending
    if (connection.status !== ConnectionStatus.PENDING) {
      throw new BadRequestException(
        'This request has already been responded to',
      );
    }

    return this.prisma.connection.update({
      where: { id: requestId },
      data: {
        status: respondDto.status,
        respondedAt: new Date(),
      },
    });
  }

  async getConnections(
    userId: string,
    page: number = 1,
    limit: number = 10,
  ): Promise<{
    connections: Connection[];
    total: number;
    page: number;
    totalPages: number;
  }> {
    const skip = (page - 1) * limit;

    const where = {
      OR: [{ fromUserId: userId }, { toUserId: userId }],
      status: ConnectionStatus.ACCEPTED,
    };

    const [connections, total] = await Promise.all([
      this.prisma.connection.findMany({
        where,
        include: {
          fromUser: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              email: true,
              photoUrl: true,
              bio: true,
              skills: true,
            },
          },
          toUser: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              email: true,
              photoUrl: true,
              bio: true,
              skills: true,
            },
          },
        },
        orderBy: { respondedAt: 'desc' },
        skip,
        take: limit,
      }),
      this.prisma.connection.count({ where }),
    ]);

    return {
      connections,
      total,
      page,
      totalPages: Math.ceil(total / limit),
    };
  }

  async getReceivedRequests(
    userId: string,
    page: number = 1,
    limit: number = 10,
  ): Promise<{
    requests: Connection[];
    total: number;
    page: number;
    totalPages: number;
  }> {
    const skip = (page - 1) * limit;

    const where = {
      toUserId: userId,
      status: ConnectionStatus.PENDING,
    };

    const [requests, total] = await Promise.all([
      this.prisma.connection.findMany({
        where,
        include: {
          fromUser: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              email: true,
              photoUrl: true,
              bio: true,
              skills: true,
            },
          },
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
      }),
      this.prisma.connection.count({ where }),
    ]);

    return {
      requests,
      total,
      page,
      totalPages: Math.ceil(total / limit),
    };
  }

  async getSentRequests(
    userId: string,
    page: number = 1,
    limit: number = 10,
  ): Promise<{
    requests: Connection[];
    total: number;
    page: number;
    totalPages: number;
  }> {
    const skip = (page - 1) * limit;

    const where = {
      fromUserId: userId,
      status: ConnectionStatus.PENDING,
    };

    const [requests, total] = await Promise.all([
      this.prisma.connection.findMany({
        where,
        include: {
          toUser: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              email: true,
              photoUrl: true,
              bio: true,
              skills: true,
            },
          },
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
      }),
      this.prisma.connection.count({ where }),
    ]);

    return {
      requests,
      total,
      page,
      totalPages: Math.ceil(total / limit),
    };
  }

  async isConnected(userId1: string, userId2: string): Promise<boolean> {
    const connection = await this.prisma.connection.findFirst({
      where: {
        OR: [
          { fromUserId: userId1, toUserId: userId2 },
          { fromUserId: userId2, toUserId: userId1 },
        ],
        status: ConnectionStatus.ACCEPTED,
      },
    });

    return !!connection;
  }

  async removeConnection(connectionId: string, userId: string): Promise<void> {
    const connection = await this.prisma.connection.findUnique({
      where: { id: connectionId },
    });

    if (!connection) {
      throw new NotFoundException('Connection not found');
    }

    // Check if user is part of the connection
    if (connection.fromUserId !== userId && connection.toUserId !== userId) {
      throw new BadRequestException('You can only remove your own connections');
    }

    await this.prisma.connection.delete({
      where: { id: connectionId },
    });
  }

  async getConnectionCount(userId: string): Promise<number> {
    return this.prisma.connection.count({
      where: {
        OR: [{ fromUserId: userId }, { toUserId: userId }],
        status: ConnectionStatus.ACCEPTED,
      },
    });
  }
}
