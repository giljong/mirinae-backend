import { Field, Int, ObjectType } from '@nestjs/graphql';
import {
  CheckupMediumType,
  CheckupSmallType,
  Counsel,
  CounselStatus,
  Enterprise,
  Event,
  Hospital,
  HospitalAdmin,
  HospitalSchedule,
  Package,
  PackageAdd,
  PackageChoice,
  PersonalInfo,
  PlatformAdmin,
  Reserver,
  User,
} from 'src/models';

@ObjectType({ description: '상담 상세 조회 (관리자) output - 회원' })
class UserOnSeeCounselDetailOutput extends User {
  @Field(() => PersonalInfo, { description: '사용자 정보' })
  personalInfo: PersonalInfo;

  @Field(() => Boolean, { description: '삭제 여부' })
  isDelete: boolean;
}

@ObjectType({ description: '상담 상세 조회 (관리자) output - 병원' })
class HospitalOnSeeCounselDetailOutput extends Hospital {
  @Field(() => [HospitalSchedule], {
    description: '병원 스케쥴들',
    nullable: true,
  })
  hospitalSchedules: HospitalSchedule[];
}

@ObjectType({ description: '상담 상세 조회 (관리자) output - 패키지' })
class PackageOnSeeCounselDetailOutput extends Package {
  @Field(() => [Enterprise], { description: '기업들', nullable: true })
  enterprises: Enterprise[];

  @Field(() => HospitalOnSeeCounselDetailOutput, { description: '병원' })
  hospital: HospitalOnSeeCounselDetailOutput;

  @Field(() => [PackageChoice], {
    description: '패키지 선택 검사들',
    nullable: true,
  })
  packageChoices: PackageChoice[];

  @Field(() => [PackageAdd], {
    description: '패키지 추가 검사들',
    nullable: true,
  })
  packageAdds: PackageAdd[];
}

@ObjectType({ description: '상담 상세 조회 (관리자) output - 상담 현황' })
class CounselStatusOnSeeCounselDetailOutput extends CounselStatus {
  @Field(() => PlatformAdmin, { description: '플랫폼 관리자', nullable: true })
  platformAdmin: PlatformAdmin;

  @Field(() => HospitalAdmin, { description: '병원 관리자', nullable: true })
  hospitalAdmin: HospitalAdmin;
}

@ObjectType({
  description: '상담 상세 조회 (관리자) output - 기본/선택 검사',
})
class ListOnSeeCounselDetailOutput extends CheckupMediumType {
  @Field(() => [CheckupSmallType], { description: '검진 세부 항목' })
  checkupSmallTypes: CheckupSmallType[];
}

@ObjectType({
  description: '상담 상세 조회 (관리자) output - 기본/선택 검사',
})
class DefaultPackageOnSeeCounselDetailOutput {
  @Field(() => Int, { description: '검사 ID' })
  id: number;

  @Field({ description: '삭제 여부' })
  isDelete: boolean;

  @Field({ description: '검진명' })
  name: string;

  @Field(() => [ListOnSeeCounselDetailOutput], {
    description: '검진 세부 항목들',
  })
  lists: ListOnSeeCounselDetailOutput[];
}

@ObjectType({ description: '상담 상세 조회 (관리자) output - 추가 검사' })
class CheckupSmallTypeOnSeeCounselDetailOutput extends CheckupSmallType {
  @Field({ description: '가격' })
  price: string;
}

@ObjectType({
  description: '상담 상세 조회 (관리자) output - 기본/선택 검사',
})
class AddListOnSeeCounselDetailOutput extends CheckupMediumType {
  @Field(() => [CheckupSmallTypeOnSeeCounselDetailOutput], {
    description: '검진 세부 항목',
  })
  checkupSmallTypes: CheckupSmallTypeOnSeeCounselDetailOutput[];
}

@ObjectType({
  description: '상담 상세 조회 (관리자) output - 기본/선택 검사',
})
class DefaultPackageAddOnSeeCounselDetailOutput {
  @Field(() => Int, { description: '검사 ID' })
  id: number;

  @Field({ description: '검진명' })
  name: string;

  @Field(() => [AddListOnSeeCounselDetailOutput], {
    description: '검진 세부 항목들',
  })
  lists: AddListOnSeeCounselDetailOutput[];
}

@ObjectType({ description: '이벤트 패키지' })
class EventPackageOnSeeCounselDetailByAdminOutput extends Package {
  @Field({ description: '병원' })
  hospital: Hospital;
}

@ObjectType({ description: '상담 상세 조회 (관리자) output - 이벤트' })
class EventOnSeeCounselDetailByAdminOutput extends Event {
  @Field(() => [EventPackageOnSeeCounselDetailByAdminOutput], {
    description: '패키지들',
  })
  packages: EventPackageOnSeeCounselDetailByAdminOutput[];
}

@ObjectType({ description: '상담 상세 조회 (관리자) output - 추가 예약자' })
class ReserverOnSeeCounselDetailByAdminOutput extends Reserver {
  @Field(() => UserOnSeeCounselDetailOutput, {
    description: '회원',
    nullable: true,
  })
  user: UserOnSeeCounselDetailOutput;

  @Field(() => Boolean, { description: '삭제 여부' })
  isDelete: boolean;
}

@ObjectType({ description: '상담 상세 조회 (관리자) output' })
export class SeeCounselDetailOutput extends Counsel {
  @Field(() => UserOnSeeCounselDetailOutput, {
    description: '회원',
    nullable: true,
  })
  user: UserOnSeeCounselDetailOutput;

  @Field(() => ReserverOnSeeCounselDetailByAdminOutput, {
    description: '추가 예약자',
    nullable: true,
  })
  reserver: ReserverOnSeeCounselDetailByAdminOutput;

  @Field(() => PlatformAdmin, { description: '추가한 관리자', nullable: true })
  platformAdmin: PlatformAdmin;

  @Field(() => PackageOnSeeCounselDetailOutput, {
    description: '패키지',
    nullable: true,
  })
  package: PackageOnSeeCounselDetailOutput;

  @Field(() => [DefaultPackageOnSeeCounselDetailOutput], {
    description: '예약한 패키지 기본 검사들',
    nullable: true,
  })
  packageBases: DefaultPackageOnSeeCounselDetailOutput[];

  @Field(() => [DefaultPackageOnSeeCounselDetailOutput], {
    description: '예약한 패키지 선택 검사들',
    nullable: true,
  })
  packageChoices: DefaultPackageOnSeeCounselDetailOutput[];

  @Field(() => [DefaultPackageAddOnSeeCounselDetailOutput], {
    description: '예약한 패키지 추가 검사들',
    nullable: true,
  })
  packageAdds: DefaultPackageAddOnSeeCounselDetailOutput[];

  @Field(() => [CounselStatusOnSeeCounselDetailOutput], {
    description: '상담 현황',
  })
  counselStatus: CounselStatusOnSeeCounselDetailOutput[];

  @Field(() => EventOnSeeCounselDetailByAdminOutput, {
    description: '선택한 이벤트',
    nullable: true,
  })
  event: EventOnSeeCounselDetailByAdminOutput;
}
