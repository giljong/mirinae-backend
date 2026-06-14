import { Field, Int, ObjectType } from '@nestjs/graphql';
import { CheckupLargeType, CheckupSmallType } from '..';

@ObjectType({ description: '검진 중분류' })
export class CheckupMediumType {
  @Field(() => Int, { description: 'ID' })
  id: number;

  @Field(() => Int, { description: '정렬 순서', nullable: true })
  index: number;

  @Field({ description: '분류명' })
  name: string;

  @Field({ description: '삭제 여부' })
  isDelete: boolean;

  // 검진 소분류들
  @Field(() => [CheckupSmallType], {
    description: '검진 소분류들',
    nullable: true,
  })
  checkupSmallTypes?: CheckupSmallType[];

  @Field(() => CheckupLargeType, { description: '검진 대분류', nullable: true })
  checkupLargeType?: CheckupLargeType;
}
