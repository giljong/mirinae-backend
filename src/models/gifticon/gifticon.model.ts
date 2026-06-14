import { Field, ObjectType } from '@nestjs/graphql';
import { GiftOrder, Payment, RefundStatus, User } from '..';

@ObjectType({ description: '기프티콘' })
export class Gifticon {
  id: number;

  @Field({ description: '코드' })
  code: string;

  @Field(() => RefundStatus, { description: '환불 상태' })
  refundStatus: RefundStatus;

  @Field(() => Date, { description: '사용 일자', nullable: true })
  usedAt: Date | null;

  @Field(() => Date, { description: '유효기간' })
  expiredAt: Date;

  @Field(() => Date, { description: '생성일' })
  createdAt: Date;

  @Field({ description: '환불 금액', nullable: true })
  refundedAmount: string | null;

  @Field(() => Date, { description: '환불 요청일', nullable: true })
  refundRequestedAt: Date | null;

  // 선물하기
  giftOrder: GiftOrder;

  // 회원
  user: User | null;
}
