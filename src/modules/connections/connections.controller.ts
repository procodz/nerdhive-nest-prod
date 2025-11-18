import {
  Controller,
  Get,
  Post,
  Delete,
  Body,
  Param,
  Query,
  Res,
  UseGuards,
  ParseIntPipe,
  DefaultValuePipe,
} from '@nestjs/common';
import { Response } from 'express';
import { ConnectionsService } from './connections.service';
import {
  SendConnectionRequestDto,
  RespondConnectionDto,
} from './dto/connection.dto';
import { ResponseHelper } from '../../common/helpers/response.helper';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { User } from '@prisma/client';

@Controller('connections')
@UseGuards(JwtAuthGuard)
export class ConnectionsController {
  constructor(
    private readonly connectionsService: ConnectionsService,
    private readonly responseHelper: ResponseHelper,
  ) {}

  @Post('request')
  async sendRequest(
    @CurrentUser() user: User,
    @Body() sendRequestDto: SendConnectionRequestDto,
    @Res() res: Response,
  ): Promise<void> {
    const connection = await this.connectionsService.sendRequest(
      user.id.toString(),
      sendRequestDto,
    );
    return this.responseHelper.created(
      res,
      'Connection request sent successfully',
      { connection },
    );
  }

  @Post('respond/:requestId')
  async respondToRequest(
    @CurrentUser() user: User,
    @Param('requestId') requestId: string,
    @Body() respondDto: RespondConnectionDto,
    @Res() res: Response,
  ): Promise<void> {
    const connection = await this.connectionsService.respondToRequest(
      requestId,
      user.id.toString(),
      respondDto,
    );
    return this.responseHelper.success(res, 'Response recorded successfully', {
      connection,
    });
  }

  @Get()
  async getConnections(
    @CurrentUser() user: User,
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(10), ParseIntPipe) limit: number,
    @Res() res: Response,
  ): Promise<void> {
    const result = await this.connectionsService.getConnections(
      user.id.toString(),
      page,
      limit,
    );
    return this.responseHelper.success(
      res,
      'Connections retrieved successfully',
      result,
    );
  }

  @Get('received')
  async getReceivedRequests(
    @CurrentUser() user: User,
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(10), ParseIntPipe) limit: number,
    @Res() res: Response,
  ): Promise<void> {
    const result = await this.connectionsService.getReceivedRequests(
      user.id.toString(),
      page,
      limit,
    );
    return this.responseHelper.success(
      res,
      'Received requests retrieved successfully',
      result,
    );
  }

  @Get('sent')
  async getSentRequests(
    @CurrentUser() user: User,
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(10), ParseIntPipe) limit: number,
    @Res() res: Response,
  ): Promise<void> {
    const result = await this.connectionsService.getSentRequests(
      user.id.toString(),
      page,
      limit,
    );
    return this.responseHelper.success(
      res,
      'Sent requests retrieved successfully',
      result,
    );
  }

  @Get('count')
  async getConnectionCount(
    @CurrentUser() user: User,
    @Res() res: Response,
  ): Promise<void> {
    const count = await this.connectionsService.getConnectionCount(
      user.id.toString(),
    );
    return this.responseHelper.success(res, 'Connection count retrieved', {
      count,
    });
  }

  @Get('is-connected/:userId')
  async isConnected(
    @CurrentUser() user: User,
    @Param('userId') userId: string,
    @Res() res: Response,
  ): Promise<void> {
    const isConnected = await this.connectionsService.isConnected(
      user.id.toString(),
      userId,
    );
    return this.responseHelper.success(res, 'Connection status retrieved', {
      isConnected,
    });
  }

  @Delete(':connectionId')
  async removeConnection(
    @CurrentUser() user: User,
    @Param('connectionId') connectionId: string,
    @Res() res: Response,
  ): Promise<void> {
    await this.connectionsService.removeConnection(
      connectionId,
      user.id.toString(),
    );
    return this.responseHelper.success(res, 'Connection removed successfully');
  }
}
