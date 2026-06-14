import { Field, Int, ObjectType, OmitType, PickType } from '@nestjs/graphql';
import { Gift, GiftFile, GiftOrder } from 'src/models';

@ObjectType({ description: '선물하기 내역 조회 (회원) output - 상품' })
class GiftOnSeeGiftOrdersByUserOutput extends PickType(Gift, [
  'name',
  'price',
] as const) {
  @Field(() => [GiftFile], { description: '상품 파일' })
  giftFiles: GiftFile[];
}

@ObjectType({ description: '선물하기 내역 조회 (회원) output - 선물하기' })
class GiftOrderOnSeeGiftOrdersByUserOutput extends OmitType(GiftOrder, [
  'giftOrderKind',
  'takerPhone',
  'isReceived',
  'usedQuantity',
  'cost',
  'gift',
] as const) {
  @Field(() => GiftOnSeeGiftOrdersByUserOutput, { description: '상품명' })
  gift: GiftOnSeeGiftOrdersByUserOutput;
}

@ObjectType({ description: '선물하기 내역 조회 (회원) output' })
export class SeeGiftOrdersByUserOutput {
  @Field(() => [GiftOrderOnSeeGiftOrdersByUserOutput], {
    description: '선물하기',
  })
  giftOrders: GiftOrderOnSeeGiftOrdersByUserOutput[];

  @Field(() => Int, { description: '총 개수' })
  totalCount: number;
}
