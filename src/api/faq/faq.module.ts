import { Module } from '@nestjs/common';
import { PrismaService } from 'src/services';
import { FaqResolver } from './faq.resolver';
import { FaqService } from './faq.service';

@Module({
  providers: [FaqResolver, FaqService, PrismaService],
})
export class FaqModule {}
