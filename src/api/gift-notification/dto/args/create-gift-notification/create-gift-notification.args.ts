import { ArgsType, Field, Int } from '@nestjs/graphql';
import { IsNumber, IsString, Length, MinLength } from 'class-validator';

@ArgsType()
export class CreateGiftNotificationArgs {
  @Field(() => Int, {
    description: '상품 ID',
  })
  @IsNumber({}, { message: '올바른 상품 ID를 입력하세요.' })
  giftId: number;

  @Field({
    description: '제목',
  })
  @IsString({ message: '올바른 제목을 입력하세요.' })
  @Length(1, 20, { message: '제목은 1~20자 내로 입력 가능합니다.' })
  title: string;

  @Field({
    description: '내용',
  })
  @IsString({ message: '올바른 내용을 입력하세요.' })
  @MinLength(1, { message: '내용을 입력해주세요.' })
  content: string;
}
