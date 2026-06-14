import { Module } from '@nestjs/common';
import { FileService, PrismaService } from 'src/services';
import { GiftController } from './gift.controller';
import { GiftResolver } from './gift.resolver';
import { GiftService } from './gift.service';

@Module({
  controllers: [GiftController],
  providers: [GiftResolver, GiftService, PrismaService, FileService],
})
export class GiftModule {}
