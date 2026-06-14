import { ArgsType, Field, Int } from '@nestjs/graphql';
import { IsInt, IsString, Length, Min } from 'class-validator';

@ArgsType()
export class RequestGiftOrderMerchantUidByCorporationArgs {
  @Field(() => Int, { description: '수량' })
  @IsInt({ message: '올바른 수량을 입력해주세요.' })
  @Min(1, { message: '수량은 최소 1 이상 입력해주세요.' })
  quantity: number;

  @Field(() => Int, { description: '상품 ID' })
  @IsInt({ message: '올바른 상품 ID을 입력해주세요.' })
  giftId: number;
}
