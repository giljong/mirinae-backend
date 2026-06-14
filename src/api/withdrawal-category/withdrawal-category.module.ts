import { Module } from '@nestjs/common';
import { PrismaService } from 'src/services';
import { WithdrawalCategoryResolver } from './withdrawal-category.resolver';
import { WithdrawalCategoryService } from './withdrawal-category.service';

@Module({
  providers: [
    WithdrawalCategoryResolver,
    WithdrawalCategoryService,
    PrismaService,
  ],
})
export class WithdrawalCategoryModule {}
