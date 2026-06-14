import { Module } from '@nestjs/common';
import { FileService, PrismaService } from 'src/services';
import { IoredisModule } from '../ioredis/ioredis.module';
import { EventController } from './event.controller';
import { EventResolver } from './event.resolver';
import { EventService } from './event.service';

@Module({
  providers: [EventResolver, EventService, PrismaService, FileService],
  controllers: [EventController],
  imports: [IoredisModule],
})
export class EventModule {}
