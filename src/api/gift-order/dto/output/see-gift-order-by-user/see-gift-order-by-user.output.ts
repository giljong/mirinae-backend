import { Field, ObjectType, OmitType, PickType } from '@nestjs/graphql';
import { Gift, GiftFile, GiftOrder } from 'src/models';

@ObjectType({ description: '선물하기 상세 조회 (회원) output - 상품' })
class GiftOnSeeGiftOrderByUserOutput extends PickType(Gift, [
  'name',
  'price',
] as const) {
  @Field(() => [GiftFile], { description: '상품 파일' })
  giftFiles: GiftFile[];
}

@ObjectType({ description: '선물하기 상세 조회 (회원) output' })
export class SeeGiftOrderByUserOutput extends OmitType(GiftOrder, [
  'giftOrderKind',
  'takerPhone',
  'isReceived',
  'usedQuantity',
  'gift',
]) {
  @Field(() => GiftOnSeeGiftOrderByUserOutput, { description: '상품명' })
  gift: GiftOnSeeGiftOrderByUserOutput;
}
