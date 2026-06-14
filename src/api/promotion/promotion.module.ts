import { Module } from '@nestjs/common';
import { FileService, PrismaService } from 'src/services';
import { IoredisModule } from '../ioredis/ioredis.module';
import { PromotionController } from './promotion.controller';
import { PromotionResolver } from './promotion.resolver';
import { PromotionService } from './promotion.service';

@Module({
  providers: [PrismaService, FileService, PromotionService, PromotionResolver],
  controllers: [PromotionController],
  imports: [IoredisModule],
})
export class PromotionModule {}
