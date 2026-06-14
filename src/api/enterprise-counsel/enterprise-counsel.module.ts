import { Module } from '@nestjs/common';
import { PrismaService } from 'src/services';
import { EnterpriseCounselResolver } from './enterprise-counsel.resolver';
import { EnterpriseCounselService } from './enterprise-counsel.service';
import { EnterpriseCounselSubscription } from './enterprise-counsel.subscription';

@Module({
  providers: [
    EnterpriseCounselResolver,
    EnterpriseCounselService,
    EnterpriseCounselSubscription,
    PrismaService,
  ],
})
export class EnterpriseCounselModule {}
