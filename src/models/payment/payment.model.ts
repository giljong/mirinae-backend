import { Field, Int, ObjectType } from '@nestjs/graphql';
import { PackagePaymentType, PaymentStatus } from '../enums';
import { Gifticon } from '../gifticon/gifticon.model';

@ObjectType({ description: '결제' })
export class Payment {
  @Field(() => Int, { description: '결제 번호' })
  id: number;

  @Field({ description: '결제 금액' })
  amount: string;

  @Field({ description: '결제 고유 번호' })
  impUid: string;

  @Field({ description: '주문 번호', nullable: true })
  merchantUid: string;

  @Field(() => Date, { description: '생성일' })
  createdAt: Date;

  @Field(() => PaymentStatus, { description: '결제 진행 상태' })
  paymentStatus: PaymentStatus;

  @Field(() => PackagePaymentType, { description: '결제 방법' })
  packagePaymentType: PackagePaymentType;

  @Field({ description: '결제자 프로필' })
  ownUserId: string;

  gifticon: Gifticon | null;
}
