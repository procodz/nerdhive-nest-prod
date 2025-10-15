import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ConflictException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Connection, ConnectionDocument } from './schemas/connection.schema';
import {
  SendConnectionRequestDto,
  RespondConnectionDto,
} from './dto/connection.dto';
import { ConnectionStatus } from '../../common/enums';

@Injectable()
export class ConnectionsService {
  constructor(
    @InjectModel(Connection.name)
    private connectionModel: Model<ConnectionDocument>,
  ) {}

  async sendRequest(
    fromUserId: string,
    sendRequestDto: SendConnectionRequestDto,
  ): Promise<ConnectionDocument> {
    const { toUserId, message } = sendRequestDto;

    // Check if connection already exists
    const existingConnection = await this.connectionModel.findOne({
      $or: [
        { fromUserId, toUserId },
        { fromUserId: toUserId, toUserId: fromUserId },
      ],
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
        existingConnection.status = ConnectionStatus.PENDING;
        existingConnection.message = message;
        existingConnection.respondedAt = undefined;
        return existingConnection.save();
      }
    }

    // Create new connection request
    const connection = new this.connectionModel({
      fromUserId,
      toUserId,
      message,
      status: ConnectionStatus.PENDING,
    });

    return connection.save();
  }

  async respondToRequest(
    requestId: string,
    userId: string,
    respondDto: RespondConnectionDto,
  ): Promise<ConnectionDocument> {
    const connection = await this.connectionModel.findById(requestId);

    if (!connection) {
      throw new NotFoundException('Connection request not found');
    }

    // Check if user is the receiver
    if (connection.toUserId.toString() !== userId) {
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

    connection.status = respondDto.status;
    connection.respondedAt = new Date();

    return connection.save();
  }

  async getConnections(
    userId: string,
    page: number = 1,
    limit: number = 10,
  ): Promise<{
    connections: ConnectionDocument[];
    total: number;
    page: number;
    totalPages: number;
  }> {
    const skip = (page - 1) * limit;

    const query = {
      $or: [{ fromUserId: userId }, { toUserId: userId }],
      status: ConnectionStatus.ACCEPTED,
    };

    const [connections, total] = await Promise.all([
      this.connectionModel
        .find(query)
        .populate('fromUserId', 'firstName lastName email photoUrl bio skills')
        .populate('toUserId', 'firstName lastName email photoUrl bio skills')
        .sort({ respondedAt: -1 })
        .skip(skip)
        .limit(limit)
        .exec(),
      this.connectionModel.countDocuments(query),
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
    requests: ConnectionDocument[];
    total: number;
    page: number;
    totalPages: number;
  }> {
    const skip = (page - 1) * limit;

    const query = {
      toUserId: userId,
      status: ConnectionStatus.PENDING,
    };

    const [requests, total] = await Promise.all([
      this.connectionModel
        .find(query)
        .populate('fromUserId', 'firstName lastName email photoUrl bio skills')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .exec(),
      this.connectionModel.countDocuments(query),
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
    requests: ConnectionDocument[];
    total: number;
    page: number;
    totalPages: number;
  }> {
    const skip = (page - 1) * limit;

    const query = {
      fromUserId: userId,
      status: ConnectionStatus.PENDING,
    };

    const [requests, total] = await Promise.all([
      this.connectionModel
        .find(query)
        .populate('toUserId', 'firstName lastName email photoUrl bio skills')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .exec(),
      this.connectionModel.countDocuments(query),
    ]);

    return {
      requests,
      total,
      page,
      totalPages: Math.ceil(total / limit),
    };
  }

  async isConnected(userId1: string, userId2: string): Promise<boolean> {
    const connection = await this.connectionModel.findOne({
      $or: [
        { fromUserId: userId1, toUserId: userId2 },
        { fromUserId: userId2, toUserId: userId1 },
      ],
      status: ConnectionStatus.ACCEPTED,
    });

    return !!connection;
  }

  async removeConnection(connectionId: string, userId: string): Promise<void> {
    const connection = await this.connectionModel.findById(connectionId);

    if (!connection) {
      throw new NotFoundException('Connection not found');
    }

    // Check if user is part of the connection
    if (
      connection.fromUserId.toString() !== userId &&
      connection.toUserId.toString() !== userId
    ) {
      throw new BadRequestException('You can only remove your own connections');
    }

    await this.connectionModel.findByIdAndDelete(connectionId);
  }

  async getConnectionCount(userId: string): Promise<number> {
    return this.connectionModel.countDocuments({
      $or: [{ fromUserId: userId }, { toUserId: userId }],
      status: ConnectionStatus.ACCEPTED,
    });
  }
}
