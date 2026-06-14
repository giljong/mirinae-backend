import { Field, ObjectType } from '@nestjs/graphql';
import { Enterprise, PersonalInfo, User } from 'src/models';

@ObjectType({ description: '기업 상세 조회 (관리자) output - 사용자 정보' })
class PersonalInfoOnSeeEnterpriseDetailByAdminOutput extends PersonalInfo {
  @Field(() => User, { description: '회원 정보', nullable: true })
  user: User;
}

@ObjectType({ description: '기업 상세 조회 (관리자) output' })
export class SeeEnterpriseDetailByAdminOutput extends Enterprise {
  @Field(() => [PersonalInfoOnSeeEnterpriseDetailByAdminOutput], {
    description: '사용자 정보들',
    nullable: true,
  })
  personalInfos: PersonalInfoOnSeeEnterpriseDetailByAdminOutput[];
}
