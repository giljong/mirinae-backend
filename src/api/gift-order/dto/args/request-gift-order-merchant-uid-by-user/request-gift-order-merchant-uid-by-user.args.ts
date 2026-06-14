import { ArgsType, Field, Int } from '@nestjs/graphql';
import { IsInt, IsString, Length, Min } from 'class-validator';

@ArgsType()
export class RequestGiftOrderMerchantUidByUserArgs {
  @Field({ description: '이름' })
  @IsString({ message: '올바른 이름을 입력해주세요.' })
  @Length(1, 30, {
    message: '이름은 최대 30자 내로 입력해주세요.',
  })
  takerName: string;

  @Field({ description: '연락처' })
  @IsString({ message: '올바른 연락처를 입력해주세요.' })
  @Length(1, 13, {
    message: '연락처는 13자 이내로 입력해주세요.',
  })
  takerPhone: string;

  @Field(() => Int, { description: '수량' })
  @IsInt({ message: '올바른 수량을 입력해주세요.' })
  @Min(1, { message: '수량은 최소 1 이상 입력해주세요.' })
  quantity: number;

  @Field(() => Int, { description: '상품 ID' })
  @IsInt({ message: '올바른 상품 ID을 입력해주세요.' })
  giftId: number;
}
