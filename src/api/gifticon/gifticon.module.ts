import { Module } from '@nestjs/common';
import { FileService, PrismaService } from 'src/services';
import { GifticonResolver } from './gifticon.resolver';
import { GifticonService } from './gifticon.service';
import { GifticonSubscription } from './gifticon.subscription';

@Module({
  providers: [
    GifticonResolver,
    GifticonService,
    PrismaService,
    FileService,
    GifticonSubscription,
  ],
})
export class GifticonModule {}
