import { ArgsType, Field, Int } from '@nestjs/graphql';
import { IsInt } from 'class-validator';

@ArgsType()
export class DeleteBannerArgs {
  @Field(() => Int, { description: '배너 ID' })
  @IsInt({
    message: '올바른 배너 ID를 입력하세요.',
  })
  id: number;
}
