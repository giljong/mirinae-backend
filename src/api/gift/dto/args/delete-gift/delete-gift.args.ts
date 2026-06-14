import { ArgsType, Field, Int } from '@nestjs/graphql';
import { IsInt } from 'class-validator';

@ArgsType()
export class DeleteGiftArgs {
  @Field(() => Int, {
    description: '상품 ID',
  })
  @IsInt({ message: '올바른 상품 ID를 입력하세요.' })
  id: number;
}
