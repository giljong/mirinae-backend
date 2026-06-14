import { Field, Int, ObjectType } from '@nestjs/graphql';
import { Gender, PackagePaymentType, PackageType } from '../enums';
import {
  Counsel,
  Enterprise,
  Event,
  Hospital,
  PackageAdd,
  PackageBase,
  PackageChoice,
} from '..';

@ObjectType({ description: '패키지' })
export class Package {
  @Field(() => Int, { description: 'ID' })
  id: number;

  @Field(() => PackageType, { description: '패키지 종류' })
  type: PackageType;

  @Field({ description: '패키지명' })
  name: string;

  @Field({ description: '패키지 코드' })
  code: string;

  @Field({ description: '가격' })
  price: string;

  @Field({ description: '할인가', nullable: true })
  discountPrice?: string;

  @Field(() => PackagePaymentType, { description: '패키지 결제방식' })
  paymentType: PackagePaymentType;

  @Field(() => Int, { description: '총 선택 검사 개수' })
  requiredChoiceCount: number;

  @Field(() => Gender, { description: '패키지 적용 성별', nullable: true })
  gender?: Gender;

  @Field({ description: '예약 가능 여부' })
  isVisible: boolean;

  @Field({ description: '이벤트 여부' })
  isEvent: boolean;

  @Field({ description: '삭제 여부' })
  isDelete: boolean;

  @Field(() => Date, { description: '생성일' })
  createdAt: Date;

  @Field(() => Date, { description: '수정일', nullable: true })
  updatedAt?: Date;

  @Field(() => Int, { description: '조회수' })
  viewCount: number;

  // 병원
  hospital: Hospital;

  // 이벤트
  event?: Event;

  // 패키지 기본 검사들
  packageBases: PackageBase[];

  // 패키지 선택 검사들
  packageChoices: PackageChoice[];

  // 패키지 추가 검사들
  packageAdds?: PackageAdd[];

  // 상담
  counsels?: Counsel[];

  // 기업들
  enterprises?: Enterprise[];
}
