import { Field, ObjectType, OmitType } from '@nestjs/graphql';
import { Gift, GiftFile, GiftNotification } from 'src/models';

@ObjectType({ description: '상품 상세 조회 output' })
export class SeeGiftOutput extends OmitType(Gift, [
  'index',
  'isVisible',
  'maxQuantity',
  'minQuantity',
  'saleCount',
  'viewCount',
  'createdAt',
] as const) {
  @Field(() => [GiftFile], { description: '상품 파일' })
  giftFiles: GiftFile[];

  @Field(() => [GiftNotification], { description: '상품 고시' })
  giftNotifications: GiftNotification[];
}
