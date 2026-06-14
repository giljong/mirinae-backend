import { Field, ObjectType } from '@nestjs/graphql';
import {
  Counsel,
  Hospital,
  Package,
  Payment,
  PersonalInfo,
  Reserver,
  User,
} from 'src/models';

@ObjectType({ description: '상담 상세 조회 (관리자) output - 회원' })
class UserOnSeeCounselDetailByUserOutput extends User {
  @Field(() => PersonalInfo, { description: '사용자 정보' })
  personalInfo: PersonalInfo;
}

@ObjectType({ description: '상담 상세 조회 (관리자) output - 패키지' })
class PackageOnSeeCounselDetailByUserOutput extends Package {
  @Field(() => Hospital, { description: '병원' })
  hospital: Hospital;
}

@ObjectType({ description: '상담 상세 조회 (관리자) output' })
export class SeeCounselDetailByUserOutput extends Counsel {
  @Field(() => UserOnSeeCounselDetailByUserOutput, {
    description: '회원',
    nullable: true,
  })
  user: UserOnSeeCounselDetailByUserOutput;

  @Field(() => PackageOnSeeCounselDetailByUserOutput, {
    description: '패키지',
    nullable: true,
  })
  package: PackageOnSeeCounselDetailByUserOutput;

  @Field(() => Reserver, { description: '추가 예약자', nullable: true })
  reserver: Reserver;

  @Field(() => Payment, { description: '결제 정보', nullable: true })
  payment: Payment;
}
