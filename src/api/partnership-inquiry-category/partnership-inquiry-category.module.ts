import { Module } from '@nestjs/common';
import { PrismaService } from 'src/services';
import { PartnershipInquiryCategoryResolver } from './partnership-inquiry-category.resolver';
import { PartnershipInquiryCategoryService } from './partnership-inquiry-category.service';

@Module({
  providers: [
    PartnershipInquiryCategoryResolver,
    PartnershipInquiryCategoryService,
    PrismaService,
  ],
})
export class PartnershipInquiryCategoryModule {}
