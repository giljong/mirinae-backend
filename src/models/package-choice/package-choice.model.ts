import { Field, Int, ObjectType } from '@nestjs/graphql';
import { Package, PackageToCheckupSmallType } from '..';

@ObjectType({ description: '패키지 선택 검사' })
export class PackageChoice {
  @Field(() => Int, { description: 'ID' })
  id: number;

  @Field({ description: '검사명' })
  name: string;

  @Field(() => Int, { description: '선택 검사 개수' })
  requiredChoiceCount: number;

  @Field({ description: '삭제 여부' })
  isDelete: boolean;

  // 패키지
  package?: Package;

  // 세부 항목들
  @Field(() => [PackageToCheckupSmallType], { description: '세부 항목들' })
  packageToCheckupSmallTypes: PackageToCheckupSmallType[];
}
