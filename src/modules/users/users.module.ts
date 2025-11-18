import { Module } from '@nestjs/common';
import { UsersService } from './users.service';
import { UsersController } from './users.controller';
import { ResponseHelper } from '../../common/helpers/response.helper';
import { PrismaModule } from '../../prisma/prisma.module';

@Module({
  imports: [PrismaModule],
  providers: [UsersService, ResponseHelper],
  controllers: [UsersController],
  exports: [UsersService],
})
export class UsersModule {}
