import { ArgsType, Field, Int } from '@nestjs/graphql';
import { IsInt } from 'class-validator';

@ArgsType()
export class SeePolicyDetailArgs {
  @Field(() => Int, { description: '약관 종류 ID' })
  @IsInt({ message: '올바른 형식의 약관 종류 ID를 입력하세요.' })
  policyCategoryId: number;
}
