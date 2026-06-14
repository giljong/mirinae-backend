import { ArgsType, Field, Int } from '@nestjs/graphql';
import { IsDate, IsInt, Max, Min } from 'class-validator';

@ArgsType()
export class SeeCounselsByUserArgs {
  @Field(() => Int, { description: '가져올 개수' })
  @IsInt({
    message: '올바른 take 값이 아닙니다.',
  })
  @Min(0, { message: 'take 값은 0 이상으로 입력하세요.' })
  @Max(1000, {
    message: 'take 값은 1,000 이하로 입력하세요.',
  })
  take: number;

  @Field(() => Int, { description: '시작할 지점' })
  @IsInt({
    message: '올바른 skip 값이 아닙니다.',
  })
  @Min(0, { message: 'take 값은 0 이상으로 입력하세요.' })
  skip: number;

  @Field(() => Date, { description: '조회 시작일(포함)' })
  @IsDate({ message: '올바른 조회 시작일를 입력하세요.' })
  gte: Date;

  @Field(() => Date, { description: '조회 종료일(포함)' })
  @IsDate({ message: '올바른 조회 종료일를 입력하세요.' })
  lte: Date;
}
