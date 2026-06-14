import { Field, Int, ObjectType } from '@nestjs/graphql';
import { Hospital, PlatformAdmin } from '..';

@ObjectType({ description: '수수료 변경 이력' })
export class FeeChangeLog {
  @Field(() => Int, { description: 'ID' })
  id: number;

  @Field({ description: '이전 수수료' })
  oldFee: number;

  @Field({ description: '새로운 수수료' })
  newFee: number;

  @Field(() => Date, { description: '생성일' })
  createdAt: Date;

  // 수정한 관리자
  platformAdmin: PlatformAdmin;

  // 수수료가 바뀐 병원
  hospital: Hospital;
}
