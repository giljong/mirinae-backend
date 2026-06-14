import { Module } from '@nestjs/common';
import { FileService, PrismaService } from 'src/services';
import { ReviewController } from './review.controller';
import { ReviewResolver } from './review.resolver';
import { ReviewService } from './review.service';

@Module({
  controllers: [ReviewController],
  providers: [ReviewResolver, ReviewService, PrismaService, FileService],
})
export class ReviewModule {}
