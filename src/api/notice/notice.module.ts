import { Module } from '@nestjs/common';
import { FileService, PrismaService } from 'src/services';
import { NoticeResolver } from './notice.resolver';
import { NoticeService } from './notice.service';
import { NoticeController } from './notice.controller';
import { IoredisModule } from '../ioredis/ioredis.module';

@Module({
  providers: [NoticeResolver, NoticeService, PrismaService, FileService],
  controllers: [NoticeController],
  imports: [IoredisModule],
})
export class NoticeModule {}
