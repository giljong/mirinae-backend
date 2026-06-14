import { Args, Context, Query, Resolver } from '@nestjs/graphql';
import { User } from 'src/models';
import { SeeSiDosOutput } from './dto/output';
import { SiDoService } from './si-do.service';
import { SeeSiDosArgs } from './dto/args';
import { CheckUser } from 'src/common';

@Resolver()
export class SiDoResolver {
  constructor(private readonly siDoService: SiDoService) {}

  @Query(() => [SeeSiDosOutput], { description: '시도 목록 조회' })
  seeSiDos(
    @Args() data: SeeSiDosArgs,
    @CheckUser() user: User,
    @Context() ctx: any,
  ) {
    ctx.description = '시도 목록 조회';
    return this.siDoService.seeSiDos(data, user);
  }
}
