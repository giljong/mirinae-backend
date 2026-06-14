import { Field, ObjectType } from '@nestjs/graphql';
import { PersonalInfo, User } from 'src/models';

@ObjectType({ description: '회원 상세 조회 (관리자) output' })
export class SeeUserDetailByAdminOutput extends User {
  @Field(() => PersonalInfo, { description: '사용자 정보' })
  personalInfo: PersonalInfo;

  @Field(() => Boolean, {
    description: '기업회원 유무(true일 경우 기업)',
    nullable: true,
  })
  isEnterprise: boolean;

  @Field({ description: '기업명', nullable: true })
  enterpriseName: string;

  @Field({ description: '유효한 기업 추천 코드', nullable: true })
  validEnterpriseCode: string;

  @Field({ description: '기업 추천 코드 시작일', nullable: true })
  validEnterpriseCodeStartedAt: Date;

  @Field({ description: '기업 추천 코드 종료일', nullable: true })
  validEnterpriseCodeEndedAt: Date;
}
