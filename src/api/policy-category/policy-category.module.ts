import { Module } from '@nestjs/common';
import { PrismaService } from 'src/services';
import { PolicyCategoryResolver } from './policy-category.resolver';
import { PolicyCategoryService } from './policy-category.service';

@Module({
  providers: [PolicyCategoryResolver, PolicyCategoryService, PrismaService],
})
export class PolicyCategoryModule {}
