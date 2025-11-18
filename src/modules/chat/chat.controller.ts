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
import { ChatService } from './chat.service';
import { SendMessageDto } from './dto/message.dto';
import { ResponseHelper } from '../../common/helpers/response.helper';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { User } from '@prisma/client';

@Controller('chat')
@UseGuards(JwtAuthGuard)
export class ChatController {
  constructor(
    private readonly chatService: ChatService,
    private readonly responseHelper: ResponseHelper,
  ) {}

  @Post('send')
  async sendMessage(
    @CurrentUser() user: User,
    @Body() sendMessageDto: SendMessageDto,
    @Res() res: Response,
  ): Promise<void> {
    const message = await this.chatService.sendMessage(
      user.id.toString(),
      sendMessageDto,
    );
    return this.responseHelper.created(res, 'Message sent successfully', {
      message,
    });
  }

  @Get('messages/:otherUserId')
  async getMessages(
    @CurrentUser() user: User,
    @Param('otherUserId') otherUserId: string,
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(50), ParseIntPipe) limit: number,
    @Res() res: Response,
  ): Promise<void> {
    const result = await this.chatService.getMessages(
      user.id.toString(),
      otherUserId,
      page,
      limit,
    );
    return this.responseHelper.success(
      res,
      'Messages retrieved successfully',
      result,
    );
  }

  @Get('conversations')
  async getConversations(
    @CurrentUser() user: User,
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(20), ParseIntPipe) limit: number,
    @Res() res: Response,
  ): Promise<void> {
    const conversations = await this.chatService.getConversations(
      user.id.toString(),
      page,
      limit,
    );
    return this.responseHelper.success(
      res,
      'Conversations retrieved successfully',
      { conversations },
    );
  }

  @Get('unread-count')
  async getUnreadCount(
    @CurrentUser() user: User,
    @Res() res: Response,
  ): Promise<void> {
    const count = await this.chatService.getUnreadCount(user.id.toString());
    return this.responseHelper.success(res, 'Unread count retrieved', {
      count,
    });
  }

  @Post('mark-read/:messageId')
  async markAsRead(
    @CurrentUser() user: User,
    @Param('messageId') messageId: string,
    @Res() res: Response,
  ): Promise<void> {
    const message = await this.chatService.markAsRead(
      messageId,
      user.id.toString(),
    );
    return this.responseHelper.success(res, 'Message marked as read', {
      message,
    });
  }

  @Post('mark-read-conversation/:otherUserId')
  async markConversationAsRead(
    @CurrentUser() user: User,
    @Param('otherUserId') otherUserId: string,
    @Res() res: Response,
  ): Promise<void> {
    await this.chatService.markConversationAsRead(
      user.id.toString(),
      otherUserId,
    );
    return this.responseHelper.success(res, 'Conversation marked as read');
  }

  @Delete(':messageId')
  async deleteMessage(
    @CurrentUser() user: User,
    @Param('messageId') messageId: string,
    @Res() res: Response,
  ): Promise<void> {
    await this.chatService.deleteMessage(messageId, user.id.toString());
    return this.responseHelper.success(res, 'Message deleted successfully');
  }

  @Get('last-message/:otherUserId')
  async getLastMessage(
    @CurrentUser() user: User,
    @Param('otherUserId') otherUserId: string,
    @Res() res: Response,
  ): Promise<void> {
    const message = await this.chatService.getLastMessage(
      user.id.toString(),
      otherUserId,
    );
    return this.responseHelper.success(res, 'Last message retrieved', {
      message,
    });
  }
}
