import { Field, ObjectType } from '@nestjs/graphql';
import { Enterprise, PersonalInfo, User } from 'src/models';

@ObjectType({ description: '기업 사용자 정보 생성 (관리자) output' })
export class CreateEnterprisePersonalInfosByAdminOutput extends PersonalInfo {
  @Field(() => User, { description: '회원 정보', nullable: true })
  user: User;

  @Field(() => Enterprise, { description: '기업', nullable: true })
  enterprise: Enterprise;
}
