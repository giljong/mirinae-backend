import { Field, Int, ObjectType } from '@nestjs/graphql';

import {
  Counsel,
  Enterprise,
  Hospital,
  Package,
  PaymentStatus,
  PersonalInfo,
  Reserver,
  User,
} from 'src/models';

@ObjectType({ description: '결제  내역 목록 조회 (관리자) output - 병원' })
class HospitalOnSeePaymentOutput extends Package {
  @Field(() => Hospital, { description: '병원' })
  hospital: Hospital;

  @Field(() => [Enterprise], { description: '기업들', nullable: true })
  enterprises: Enterprise[];
}

@ObjectType({ description: '결제 내역 목록 조회 (관리자) output - 회원' })
class UserOnSeePaymentOutput extends User {
  @Field(() => PersonalInfo, { description: '사용자 정보' })
  personalInfo: PersonalInfo;
}

@ObjectType({ description: '결제 내역 목록 조회 (관리자) output - 패키지' })
class PackageOnSeePaymentOutput extends Counsel {
  @Field(() => HospitalOnSeePaymentOutput, { description: '결제 내역 목록' })
  package: HospitalOnSeePaymentOutput;

  @Field({ description: '정산 금액' })
  calculated: string;

  @Field(() => UserOnSeePaymentOutput, { description: '회원', nullable: true })
  user: UserOnSeePaymentOutput;

  @Field(() => PaymentStatus, { description: '결제 상태' })
  paymentStatus: PaymentStatus;

  @Field(() => Reserver, {
    description: '추가 예약자',
    nullable: true,
  })
  reserver: Reserver;
}

@ObjectType({ description: '결제 내역 조회 (관리자) output' })
export class SeePaymentByOutput {
  @Field(() => [PackageOnSeePaymentOutput], { description: '결제 목록' })
  payments: PackageOnSeePaymentOutput[];

  @Field(() => Int, { description: '총 개수' })
  totalCount: number;
}
