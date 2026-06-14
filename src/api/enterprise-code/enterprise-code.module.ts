import { Module } from '@nestjs/common';
import { PrismaService } from 'src/services';
import { EnterpriseCodeResolver } from './enterprise-code.resolver';
import { EnterpriseCodeService } from './enterprise-code.service';

@Module({
  providers: [EnterpriseCodeResolver, EnterpriseCodeService, PrismaService],
})
export class EnterpriseCodeModule {}
