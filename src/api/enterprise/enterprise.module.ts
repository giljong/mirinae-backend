import { Module } from '@nestjs/common';
import { PrismaService } from 'src/services';
import { EnterpriseResolver } from './enterprise.resolver';
import { EnterpriseService } from './enterprise.service';

@Module({
  providers: [EnterpriseResolver, EnterpriseService, PrismaService],
})
export class EnterpriseModule {}
