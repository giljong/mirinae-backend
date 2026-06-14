import { Field, Int, ObjectType } from '@nestjs/graphql';
import {
  CheckupSmallType,
  Counsel,
  PackageBase,
  PackageChoice,
  PackageAdd,
} from '..';
import { PackageCheckupType } from '../enums';

@ObjectType({ description: '패키지 검사 - 세부 항목 연결' })
export class PackageToCheckupSmallType {
  @Field(() => Int, { description: 'ID' })
  id: number;

  @Field(() => PackageCheckupType, { description: '패키지 검사 종류' })
  type: PackageCheckupType;

  @Field({ description: '추가 검사 가격', nullable: true })
  price: string;

  @Field({ description: '삭제 여부' })
  isDelete: boolean;

  @Field(() => Boolean, { description: '매출 포함 여부' })
  isSalse: boolean;

  // 패키지 기본
  packageBase?: PackageBase;

  // 패키지 선택
  packageChoice?: PackageChoice;

  // 패키지 추가
  packageAdd?: PackageAdd;

  // 검진 소분류
  @Field(() => CheckupSmallType, { description: '검진 소분류' })
  checkupSmallType: CheckupSmallType;

  // 상담들
  counsels?: Counsel[];
}
