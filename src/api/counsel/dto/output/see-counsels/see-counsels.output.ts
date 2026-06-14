import { Field, Int, ObjectType } from '@nestjs/graphql';
import {
  Counsel,
  CounselStatus,
  Hospital,
  HospitalAdmin,
  Package,
  PersonalInfo,
  PlatformAdmin,
  Reserver,
  User,
} from 'src/models';

@ObjectType({ description: '상담 내역 조회 (관리자) output - 회원' })
class UserOnSeeCounselsOutput extends User {
  @Field(() => PersonalInfo, { description: '사용자 정보' })
  personalInfo: PersonalInfo;

  @Field(() => Boolean, { description: '삭제 여부' })
  isDelete: boolean;
}

@ObjectType({ description: '상담 내역 조회 (관리자) output - 비회원' })
class ReserverOnSeeCounselsOutput extends Reserver {
  @Field(() => Boolean, { description: '삭제 여부' })
  isDelete: boolean;
}

@ObjectType({ description: '상담 내역 조회 (관리자) output - 상담 현황' })
class PackageOnSeeCounselsOutput extends Package {
  @Field(() => Hospital, { description: '병원' })
  hospital: Hospital;
}

@ObjectType({ description: '상담 내역 조회 (관리자) output - 상담 현황' })
class CounselStatusOnSeeCounselsOutput extends CounselStatus {
  @Field(() => PlatformAdmin, { description: '플랫폼 관리자', nullable: true })
  platformAdmin: PlatformAdmin;

  @Field(() => HospitalAdmin, { description: '병원 관리자', nullable: true })
  hospitalAdmin: HospitalAdmin;
}

@ObjectType({ description: '상담 내역 조회 (관리자) output - 상담' })
class CounselOnSeeCounselsOutput extends Counsel {
  @Field(() => UserOnSeeCounselsOutput, { description: '회원', nullable: true })
  user: UserOnSeeCounselsOutput;

  @Field(() => ReserverOnSeeCounselsOutput, {
    description: '추가 예약자',
    nullable: true,
  })
  reserver: ReserverOnSeeCounselsOutput;

  @Field(() => PlatformAdmin, { description: '플랫폼 관리자', nullable: true })
  platformAdmin: PlatformAdmin;

  @Field(() => PackageOnSeeCounselsOutput, {
    description: '패키지',
    nullable: true,
  })
  package: PackageOnSeeCounselsOutput;

  @Field(() => [CounselStatusOnSeeCounselsOutput], {
    description: '상담 현황',
  })
  counselStatus: CounselStatusOnSeeCounselsOutput[];
}

@ObjectType({ description: '상담 내역 조회 (관리자) output' })
export class SeeCounselsOutput {
  @Field(() => [CounselOnSeeCounselsOutput], { description: '상담들' })
  counsels: CounselOnSeeCounselsOutput[];

  @Field(() => Int, { description: '총 개수' })
  totalCount: number;
}
