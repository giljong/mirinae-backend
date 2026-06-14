import { ArgsType, Field, Int } from '@nestjs/graphql';
import { IsInt } from 'class-validator';

@ArgsType()
export class SeePromotionDetailArgs {
  @Field(() => Int, { description: '프로모션 ID' })
  @IsInt({
    message: '올바른 프로모션 ID를 입력하세요.',
  })
  id: number;
}
