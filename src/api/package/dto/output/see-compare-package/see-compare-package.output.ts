import { Field, Float, Int, ObjectType } from '@nestjs/graphql';
import {
  Gender,
  Package,
  PackageBase,
  PackageChoice,
  PackagePaymentType,
  PackageType,
} from 'src/models';
@ObjectType({ description: '특정 병원의 패키지 상세' })
export class ComparePackageOutput extends Package {
  @Field(() => Float, { description: '거리' })
  distance: number;

  @Field({ description: '병원 이름' })
  hospitalName: string;

  @Field(() => Int, { description: '패키지 id' })
  id: number;

  @Field(() => PackageType, { description: '일반/기업 여부' })
  type: PackageType;

  @Field({ description: '패키지 이름' })
  name: string;

  @Field({ description: '패키지 코드' })
  code: string;

  @Field(() => Boolean, { description: '이벤트 여부' })
  isEvent: boolean;

  @Field({ description: '패키지 가격' })
  price: string;

  @Field({ description: '할인가', nullable: true })
  discountPrice: string;

  @Field(() => PackagePaymentType, { description: '결제 방식' })
  paymentType: PackagePaymentType;

  @Field(() => Gender, { description: '성별', nullable: true })
  gender: Gender;

  @Field(() => [PackageBase], { description: '기본 패키지', nullable: true })
  packageBases: PackageBase[];

  @Field(() => [PackageChoice], { description: '선택 패키지', nullable: true })
  packageChoices: PackageChoice[];
}
