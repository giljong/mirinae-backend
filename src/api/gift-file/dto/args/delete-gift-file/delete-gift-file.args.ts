import { ArgsType, Field, Int } from '@nestjs/graphql';
import { IsInt } from 'class-validator';

@ArgsType()
export class DeleteGiftFileArgs {
  @Field(() => Int, {
    description: '상품 파일 ID',
  })
  @IsInt({ message: '올바른 상품 파일 ID를 입력하세요.' })
  id: number;
}
