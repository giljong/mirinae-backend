import { ArgsType, Field, Int } from '@nestjs/graphql';
import { IsNumber, IsString, Length } from 'class-validator';

@ArgsType()
export class CreateGiftFileArgs {
  @Field(() => Int, {
    description: '상품 ID',
  })
  @IsNumber({}, { message: '올바른 상품 ID를 입력하세요.' })
  giftId: number;

  @Field({
    description: '파일명',
  })
  @IsString({ message: '올바른 파일명을 입력하세요.' })
  @Length(1, 100, { message: '파일명은 1~100자 내로 입력하세요.' })
  name: string;
}
