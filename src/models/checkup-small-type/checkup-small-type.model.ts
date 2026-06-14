import { Field, Int, ObjectType } from '@nestjs/graphql';
import { CheckupMediumType, PackageToCheckupSmallType } from '..';

@ObjectType({ description: '검진 소분류' })
export class CheckupSmallType {
  @Field(() => Int, { description: 'ID' })
  id: number;

  @Field({ description: '분류명' })
  name: string;

  @Field({ description: '설명' })
  description: string;

  @Field({ description: '삭제 여부' })
  isDelete: boolean;

  // 검진 중분류
  @Field(() => CheckupMediumType, { description: '검진 중분류' })
  checkupMediumType: CheckupMediumType;

  // 패키지 검사들
  packageToCheckupSmallTypes?: PackageToCheckupSmallType[];
}
