import { Field, Int, ObjectType } from '@nestjs/graphql';
import { PersonalInfo, Reserver, User } from 'src/models';

@ObjectType({ description: '회원 목록 조회 (관리자) output' })
class UsersOnSeeUsersByAdminOutput extends User {
  @Field(() => PersonalInfo, { description: '사용자 정보' })
  personalInfo: PersonalInfo;

  @Field(() => Boolean, {
    description: '기업회원 유무(true일 경우 기업)',
    nullable: true,
  })
  isEnterprise: boolean;

  @Field({ description: '기업명', nullable: true })
  enterpriseName: string;

  @Field(() => Int, { description: '상담 건수' })
  counselCount: number;

  @Field(() => Int, { description: '결제 건수' })
  paymentCount: number;

  @Field(() => [Reserver], { description: '추가 예약자들', nullable: true })
  reservers: Reserver[];
}

@ObjectType({ description: '회원 목록 조회 (관리자) output' })
export class SeeUsersByAdminOutput {
  @Field(() => [UsersOnSeeUsersByAdminOutput], { description: '회원들' })
  users: UsersOnSeeUsersByAdminOutput[];

  @Field(() => Int, { description: '총 개수' })
  totalCount: number;
}
