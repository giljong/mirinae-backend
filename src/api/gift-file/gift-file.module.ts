import { Module } from '@nestjs/common';
import { FileService, PrismaService } from 'src/services';
import { GiftFileResolver } from './gift-file.resolver';
import { GiftFileService } from './gift-file.service';

@Module({
  providers: [GiftFileResolver, GiftFileService, PrismaService, FileService],
})
export class GiftFileModule {}
