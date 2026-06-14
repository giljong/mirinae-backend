import { Context, Query, Resolver } from '@nestjs/graphql';
import { WithdrawalCategory } from 'src/models';
import { WithdrawalCategoryService } from './withdrawal-category.service';

@Resolver()
export class WithdrawalCategoryResolver {
  constructor(
    private readonly withdrawalCategoryService: WithdrawalCategoryService,
  ) {}

  @Query(() => [WithdrawalCategory], { description: '탈퇴 사유 목록 조회' })
  seeWithdrawalCategories(@Context() ctx: any) {
    ctx.description = '탈퇴 사유 목록 조회';
    return this.withdrawalCategoryService.seeWithdrawalCategories();
  }
}
