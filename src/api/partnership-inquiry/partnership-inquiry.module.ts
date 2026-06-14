import { Module } from '@nestjs/common';
import { PrismaService } from 'src/services';
import { PartnershipInquiryResolver } from './partnership-inquiry.resolver';
import { PartnershipInquiryService } from './partnership-inquiry.service';
import { PartnershipInquirySubscription } from './partnership-inquiry.subscription';

@Module({
  providers: [
    PartnershipInquiryResolver,
    PartnershipInquiryService,
    PartnershipInquirySubscription,
    PrismaService,
  ],
})
export class PartnershipInquiryModule {}
