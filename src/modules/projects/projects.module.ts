import { Module } from '@nestjs/common';
import { PrismaModule } from '../../prisma/prisma.module';
import { ProjectsService } from './projects.service';
import { ProjectsController } from './projects.controller';
import { ResponseHelper } from '../../common/helpers/response.helper';

@Module({
  imports: [PrismaModule],
  providers: [ProjectsService, ResponseHelper],
  controllers: [ProjectsController],
  exports: [ProjectsService],
})
export class ProjectsModule {}
