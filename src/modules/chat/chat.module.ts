import { Module } from '@nestjs/common';
import { ChatService } from './chat.service';
import { ChatController } from './chat.controller';
import { ResponseHelper } from '../../common/helpers/response.helper';
import { PrismaModule } from '../../prisma/prisma.module';

@Module({
  imports: [PrismaModule],
  providers: [ChatService, ResponseHelper],
  controllers: [ChatController],
  exports: [ChatService],
})
export class ChatModule {}
