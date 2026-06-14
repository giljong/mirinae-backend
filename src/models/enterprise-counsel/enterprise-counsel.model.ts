import { Field, Int, ObjectType } from '@nestjs/graphql';
import { PlatformAdmin } from '..';

@ObjectType({ description: '기업/단체 상담' })
export class EnterpriseCounsel {
  @Field(() => Int, { description: 'ID' })
  id: number;

  @Field({ description: '기업/단체명' })
  name: string;

  @Field({ description: '담당자명' })
  managerName: string;

  @Field({ description: '담당자 연락처' })
  managerPhone: string;

  @Field({ description: '이메일' })
  email: string;

  @Field(() => Int, { description: '인원' })
  memberCount: number;

  @Field({ description: '지역' })
  region: string;

  @Field({ description: '문의 내용' })
  content: string;

  @Field({ description: '문의 진행 사항', nullable: true })
  memo?: string;

  @Field({ description: '확인 여부' })
  isConfirm: boolean;

  @Field(() => Date, { description: '생성일' })
  createdAt: Date;

  // 담당 관리자
  platformAdmin?: PlatformAdmin;
}
