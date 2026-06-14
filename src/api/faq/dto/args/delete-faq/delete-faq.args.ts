import { ArgsType, Field, Int } from '@nestjs/graphql';
import { IsInt } from 'class-validator';

@ArgsType()
export class DeleteFaqArgs {
  @Field(() => Int, {
    description: 'FAQ ID',
  })
  @IsInt({ message: '올바른 FAQ ID를 입력하세요.' })
  id: number;
}
