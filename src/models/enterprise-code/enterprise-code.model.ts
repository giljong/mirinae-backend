import { Field, Int, ObjectType } from '@nestjs/graphql';
import { Counsel, Enterprise, User } from '..';

@ObjectType({ description: '기업 코드' })
export class EnterpriseCode {
  @Field(() => Int, { description: 'ID' })
  id: number;

  @Field({ description: '코드' })
  code: string;

  @Field(() => Date, { description: '시작일' })
  startedAt: Date;

  @Field(() => Date, { description: '종료일' })
  endedAt: Date;

  // 기업
  enterprise: Enterprise;

  // 회원들
  users?: User[];

  // 상담들
  counsels?: Counsel[];
}
