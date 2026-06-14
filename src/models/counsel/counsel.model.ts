import { Field, Int, ObjectType } from '@nestjs/graphql';

import {
  CounselStatus,
  Package,
  User,
  EnterpriseCode,
  PackageToCheckupSmallType,
  Reserver,
  Event,
} from '..';
import { CounselStatusType, CounselType, PackagePaymentType } from '../enums';

@ObjectType({ description: '상담' })
export class Counsel {
  @Field(() => Int, { description: 'ID' })
  id: number;

  @Field(() => CounselType, { description: '상담 종류' })
  type: CounselType;

  @Field({ description: '상담 가능 시간', nullable: true })
  counselTime?: string;

  @Field(() => Date, { description: '검진 1희망 일자' })
  desiredDate1: Date;

  @Field(() => Date, { description: '검진 2희망 일자' })
  desiredDate2: Date;

  @Field({ description: '문의 사항', nullable: true })
  inquiry?: string;

  @Field(() => Date, { description: '예약 확정일', nullable: true })
  fixedReservationDate?: Date;

  @Field({ description: '우편번호', nullable: true })
  zip?: string;

  @Field({ description: '주소', nullable: true })
  address?: string;

  @Field({ description: '상세 주소', nullable: true })
  addressDetail?: string;

  @Field({ description: '패키지 총 가격', nullable: true })
  totalPrice?: string;

  @Field({ description: '패키지 기본 + 선택 가격', nullable: true })
  baseSelectPrice?: string;

  @Field({ description: '할인가', nullable: true })
  discountPrice?: string;

  @Field({ description: '패키지 추가 가격', nullable: true })
  addPrice?: string;

  @Field(() => Int, { description: '수수료(%)', nullable: true })
  fee?: number;

  @Field(() => PackagePaymentType, { description: '결제 수단', nullable: true })
  paymentType?: PackagePaymentType;

  @Field(() => CounselStatusType, { description: '최신 상담 현황 종류' })
  latestCounselStatusType: CounselStatusType;

  @Field({ description: '국가검진 진행 여부' })
  isNational: boolean;

  @Field({ description: '이벤트 여부' })
  isEvent: boolean;

  @Field(() => Date, { description: '생성일' })
  createdAt: Date;

  // 회원
  user: User;

  // 추가 예약자
  reserver?: Reserver;

  // 패키지
  package?: Package;

  // 기업 코드
  enterpriseCode?: EnterpriseCode;

  // 세부 항목들
  packageToCheckupSmallTypes: PackageToCheckupSmallType[];

  // 상담 현황들
  counselStatus: CounselStatus[];

  event?: Event;
}
