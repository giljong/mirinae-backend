import { ArgsType, Field, Int } from '@nestjs/graphql';
import { IsInt } from 'class-validator';

@ArgsType()
export class CancelCounselByUserArgs {
  @Field(() => Int, { description: '상담 id' })
  @IsInt({ message: '올바른 상담 ID를 입력하세요.' })
  id: number;
}
