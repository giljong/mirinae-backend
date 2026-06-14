import { Field, Int, ObjectType } from '@nestjs/graphql';
import {
  Corporation,
  Gift,
  GiftOrderKind,
  PaymentStatus,
  RefundStatus,
  User,
} from '..';

@ObjectType({ description: '선물하기' })
export class GiftOrder {
  id: number;

  @Field({ description: '주문 코드' })
  code: string;

  @Field(() => GiftOrderKind, { description: '선물하기 종류' })
  giftOrderKind: GiftOrderKind;

  @Field(() => PaymentStatus, { description: '선결제 상태' })
  paymentStatus: PaymentStatus;

  @Field(() => RefundStatus, { description: '환불 상태' })
  refundStatus: RefundStatus;

  @Field(() => Boolean, { description: '수령 여부' })
  isReceived: boolean;

  @Field({ description: '받는 사람 이름', nullable: true })
  takerName: string | null;

  @Field({ description: '받는 사람 연락처', nullable: true })
  takerPhone: string | null;

  impUid: string;

  merchantUid: string;

  @Field(() => Int, { description: '총 수량' })
  quantity: number;

  @Field(() => Int, { description: '사용 수량' })
  usedQuantity: number;

  @Field({ description: '총 금액' })
  cost: string;

  @Field(() => Date, { description: '구매 취소 가능 일자' })
  cancellableDate: Date;

  // 삭제 여부
  isDelete: boolean;

  @Field(() => Date, { description: '생성일' })
  createdAt: Date;

  @Field(() => Date, { description: '결제일', nullable: true })
  paidAt: Date | null;

  @Field(() => Date, { description: '취소일', nullable: true })
  cancelledAt: Date | null;

  @Field({ description: '취소 금액', nullable: true })
  cancelledAmount: string | null;

  // 선물한 사람
  giver: User | null;

  // 선물 받은 사람
  taker: User | null;

  // 법인
  corporation: Corporation | null;

  // 선물
  gift: Gift;
}
