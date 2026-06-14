import { Field, ObjectType, OmitType, PickType } from '@nestjs/graphql';
import { Gift, Gifticon, GiftNotification } from 'src/models';

@ObjectType({ description: '기프티콘 상세 조회 (회원) output - 상품' })
class GiftOnSeeGiftconByUserOutput extends PickType(Gift, [
  'name',
  'price',
] as const) {
  @Field(() => [GiftNotification], { description: '상품 고시 목록' })
  giftNotifications: GiftNotification[];
}

@ObjectType({ description: '기프티콘 상세 조회 (회원) output - 기프티콘' })
export class SeeGiftconByUserOutput extends OmitType(Gifticon, [
  'giftOrder',
  'user',
] as const) {
  @Field(() => GiftOnSeeGiftconByUserOutput, { description: '상품' })
  gift: GiftOnSeeGiftconByUserOutput;

  @Field(() => String, { description: '주문자명' })
  giverName: string;
}
