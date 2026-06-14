import { Module } from '@nestjs/common';
import { PrismaService } from 'src/services';
import { PolicyResolver } from './policy.resolver';
import { PolicyService } from './policy.service';

@Module({
  providers: [PolicyResolver, PolicyService, PrismaService],
})
export class PolicyModule {}
