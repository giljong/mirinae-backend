import { Module } from '@nestjs/common';
import { PrismaService } from 'src/services';
import { UserInquiryResolver } from './user-inquiry.resolver';
import { UserInquiryService } from './user-inquiry.service';
import { UserInquirySubscription } from './user-inquiry.subscription';

@Module({
  providers: [
    UserInquirySubscription,
    UserInquiryResolver,
    UserInquiryService,
    PrismaService,
  ],
})
export class UserInquiryModule {}
