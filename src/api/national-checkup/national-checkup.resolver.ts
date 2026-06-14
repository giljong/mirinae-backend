import { UseGuards } from '@nestjs/common';
import { Args, Context, Mutation, Query, Resolver } from '@nestjs/graphql';
import { ConfirmCheckupTargetArgs } from './dto/args';
import { NationalCheckupService } from './national-checkup.service';

@Resolver()
export class NationalCheckupResolver {
  constructor(
    private readonly nationalCheckupService: NationalCheckupService,
  ) {}

  @Query(() => Boolean, { description: '국가건강검진 대상여부 조회' })
  confirmCheckupTarget(
    @Args() confirmCheckupTargetArgs: ConfirmCheckupTargetArgs,
  ) {
    return this.nationalCheckupService.confirmCheckupTarget(
      confirmCheckupTargetArgs,
    );
  }

  @Query(() => Boolean, { description: '국가건강검진결과 조회' })
  seeCheckupResult() {
    return this.nationalCheckupService.seeCheckupResult();
  }

  @Query(() => Boolean, { description: '국가건강검진결과 조회' })
  seeCheckupResult2() {
    return this.nationalCheckupService.seeCheckupResult2();
  }
}
