import { Module } from '@nestjs/common';
import { FileService, PrismaService } from 'src/services';
import { BannerResolver } from './banner.resolver';
import { BannerService } from './banner.service';
import { BannerController } from './banner.controller';

@Module({
  providers: [BannerResolver, BannerService, PrismaService, FileService],
  controllers: [BannerController],
})
export class BannerModule {}
