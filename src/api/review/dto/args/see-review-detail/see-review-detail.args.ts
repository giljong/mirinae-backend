import { ArgsType, Field, Int } from '@nestjs/graphql';
import { IsInt, Min } from 'class-validator';

@ArgsType()
export class SeeReviewDetailArgs {
  @Field(() => Int, { description: '이용 후기 ID' })
  @IsInt({ message: '올바른 후기 ID를 입력하세요.' })
  @Min(0, { message: '올바른 후기 ID를 입력하세요.' })
  id: number;
}
