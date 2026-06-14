import { ArgsType, Field, Int } from '@nestjs/graphql';
import { IsInt } from 'class-validator';

@ArgsType()
export class SeeHealthInfoDetailArgs {
  @Field(() => Int, { description: '건강 정보 ID' })
  @IsInt({
    message: '올바른 건강 정보 ID를 입력하세요.',
  })
  id: number;
}
