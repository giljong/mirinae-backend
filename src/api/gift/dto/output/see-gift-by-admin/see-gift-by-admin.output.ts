import { Field, ObjectType } from '@nestjs/graphql';
import { Gift, GiftFile, GiftNotification } from 'src/models';

@ObjectType({ description: '상품 상세 조회 (관리자) output' })
export class SeeGiftByAdminOutput extends Gift {
  @Field(() => [GiftFile], { description: '상품 파일' })
  giftFiles: GiftFile[];

  @Field(() => [GiftNotification], { description: '상품 고시' })
  giftNotifications: GiftNotification[];
}
