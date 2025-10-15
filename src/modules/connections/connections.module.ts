import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { ConnectionsService } from './connections.service';
import { ConnectionsController } from './connections.controller';
import { Connection, ConnectionSchema } from './schemas/connection.schema';
import { ResponseHelper } from '../../common/helpers/response.helper';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Connection.name, schema: ConnectionSchema },
    ]),
  ],
  providers: [ConnectionsService, ResponseHelper],
  controllers: [ConnectionsController],
  exports: [ConnectionsService],
})
export class ConnectionsModule {}
