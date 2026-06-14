import { ArgsType, Field, Int } from '@nestjs/graphql';
import { IsInt } from 'class-validator';

@ArgsType()
export class TogglerPackageFavoriteByUserArgs {
  @Field(() => Int, { description: '패키지 ID' })
  @IsInt({ message: '올바른 패키지 ID를 입력하세요.' })
  id: number;
}
