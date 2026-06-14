import { ArgsType, Field, Int } from '@nestjs/graphql';
import { IsInt, Min } from 'class-validator';

@ArgsType()
export class seeCounselPackageByUserArgs {
  @Field(() => Int, { description: '패키지 ID' })
  @IsInt({
    message: '올바른 패키지 ID 값이 아닙니다.',
  })
  @Min(0, { message: '올바른 패키지 ID를 입력하세요.' })
  id: number;
}
