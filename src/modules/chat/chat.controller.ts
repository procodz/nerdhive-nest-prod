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
import { UserDocument } from '../users/schemas/user.schema';

@Controller('chat')
@UseGuards(JwtAuthGuard)
export class ChatController {
  constructor(
    private readonly chatService: ChatService,
    private readonly responseHelper: ResponseHelper,
  ) {}

  @Post('send')
  async sendMessage(
    @CurrentUser() user: UserDocument,
    @Body() sendMessageDto: SendMessageDto,
    @Res() res: Response,
  ): Promise<void> {
    const message = await this.chatService.sendMessage(
      user._id.toString(),
      sendMessageDto,
    );
    return this.responseHelper.created(res, 'Message sent successfully', {
      message,
    });
  }

  @Get('messages/:otherUserId')
  async getMessages(
    @CurrentUser() user: UserDocument,
    @Param('otherUserId') otherUserId: string,
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(50), ParseIntPipe) limit: number,
    @Res() res: Response,
  ): Promise<void> {
    const result = await this.chatService.getMessages(
      user._id.toString(),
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
    @CurrentUser() user: UserDocument,
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('limit', new DefaultValuePipe(20), ParseIntPipe) limit: number,
    @Res() res: Response,
  ): Promise<void> {
    const conversations = await this.chatService.getConversations(
      user._id.toString(),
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
    @CurrentUser() user: UserDocument,
    @Res() res: Response,
  ): Promise<void> {
    const count = await this.chatService.getUnreadCount(user._id.toString());
    return this.responseHelper.success(res, 'Unread count retrieved', {
      count,
    });
  }

  @Post('mark-read/:messageId')
  async markAsRead(
    @CurrentUser() user: UserDocument,
    @Param('messageId') messageId: string,
    @Res() res: Response,
  ): Promise<void> {
    const message = await this.chatService.markAsRead(
      messageId,
      user._id.toString(),
    );
    return this.responseHelper.success(res, 'Message marked as read', {
      message,
    });
  }

  @Post('mark-read-conversation/:otherUserId')
  async markConversationAsRead(
    @CurrentUser() user: UserDocument,
    @Param('otherUserId') otherUserId: string,
    @Res() res: Response,
  ): Promise<void> {
    await this.chatService.markConversationAsRead(
      user._id.toString(),
      otherUserId,
    );
    return this.responseHelper.success(res, 'Conversation marked as read');
  }

  @Delete(':messageId')
  async deleteMessage(
    @CurrentUser() user: UserDocument,
    @Param('messageId') messageId: string,
    @Res() res: Response,
  ): Promise<void> {
    await this.chatService.deleteMessage(messageId, user._id.toString());
    return this.responseHelper.success(res, 'Message deleted successfully');
  }

  @Get('last-message/:otherUserId')
  async getLastMessage(
    @CurrentUser() user: UserDocument,
    @Param('otherUserId') otherUserId: string,
    @Res() res: Response,
  ): Promise<void> {
    const message = await this.chatService.getLastMessage(
      user._id.toString(),
      otherUserId,
    );
    return this.responseHelper.success(res, 'Last message retrieved', {
      message,
    });
  }
}
