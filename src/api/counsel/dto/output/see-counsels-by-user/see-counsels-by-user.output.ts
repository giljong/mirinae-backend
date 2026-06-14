import { Field, Int, ObjectType } from '@nestjs/graphql';
import {
  CheckupMediumType,
  CheckupSmallType,
  Counsel,
  Hospital,
  Package,
  PersonalInfo,
  Reserver,
  User,
} from 'src/models';

@ObjectType({ description: '예약 확정 내역 조회 (사용자) output' })
class UserOnSeeCounselsByUserOutput extends User {
  @Field(() => PersonalInfo, { description: '사용자 정보' })
  personalInfo: PersonalInfo;
}

@ObjectType({
  description: '예약 확정 내역 조회 (사용자) output - 기본/선택 검사',
})
class ListOnSeeCounselsByUserOutput extends CheckupMediumType {
  @Field(() => [CheckupSmallType], { description: '검진 세부 항목' })
  checkupSmallTypes: CheckupSmallType[];
}

@ObjectType({
  description: '예약 확정 내역 조회 (사용자) output - 기본/선택 검사',
})
class PackageClassOnSeeCounselsByUserOutput {
  @Field(() => Int, { description: '검사 ID' })
  id: number;

  @Field({ description: '검진명' })
  name: string;

  @Field(() => [ListOnSeeCounselsByUserOutput], {
    description: '검진 세부 항목들',
  })
  lists: ListOnSeeCounselsByUserOutput[];
}

@ObjectType({ description: '예약 확정 내역 조회 (사용자) output - 추가 검사' })
class CheckupSmallTypeOnSeeCounselsByUserOutput extends CheckupSmallType {
  @Field({ description: '가격' })
  price: string;
}

@ObjectType({
  description: '예약 확정 내역 조회 (사용자) output - 기본/선택 검사',
})
class AddListOnSeeCounselsByUserOutput extends CheckupMediumType {
  @Field(() => [CheckupSmallTypeOnSeeCounselsByUserOutput], {
    description: '검진 세부 항목',
  })
  checkupSmallTypes: CheckupSmallTypeOnSeeCounselsByUserOutput[];
}

@ObjectType({
  description: '예약 확정 내역 조회 (사용자) output - 기본/선택 검사',
})
class PackageAddOnSeeCounselsByUserOutput {
  @Field(() => Int, { description: '검사 ID' })
  id: number;

  @Field({ description: '검사명' })
  name: string;

  @Field(() => [AddListOnSeeCounselsByUserOutput], {
    description: '검진 세부 항목들',
  })
  lists: AddListOnSeeCounselsByUserOutput[];
}

@ObjectType({ description: '예약 확정 내역 조회 (사용자) output - 패키지' })
class PackageOnSeeCounselsByUsersOutput extends Package {
  @Field(() => Hospital, { description: '병원' })
  hospital: Hospital;
}

@ObjectType({ description: '예약 확정 내역 조회 (사용자) output' })
class CounselOnSeeCounselsByUserOutput extends Counsel {
  @Field(() => UserOnSeeCounselsByUserOutput, {
    description: '사용자',
    nullable: true,
  })
  user: UserOnSeeCounselsByUserOutput;

  @Field(() => Reserver, { description: '추가 예약자', nullable: true })
  reserver: Reserver;

  @Field(() => PackageOnSeeCounselsByUsersOutput, {
    description: '예약한 패키지',
    nullable: true,
  })
  package: PackageOnSeeCounselsByUsersOutput;

  @Field(() => [PackageClassOnSeeCounselsByUserOutput], {
    description: '예약한 패키지 기본 검사들',
    nullable: true,
  })
  bases: PackageClassOnSeeCounselsByUserOutput[];

  @Field(() => [PackageClassOnSeeCounselsByUserOutput], {
    description: '예약한 패키지 선택 검사들',
    nullable: true,
  })
  choices: PackageClassOnSeeCounselsByUserOutput[];

  @Field(() => [PackageAddOnSeeCounselsByUserOutput], {
    description: '예약한 패키지 추가 검사들',
    nullable: true,
  })
  adds: PackageAddOnSeeCounselsByUserOutput[];
}

@ObjectType({ description: '예약 확정 내역 조회 (사용자) output' })
export class SeeCounselsByUserOutput {
  @Field(() => [CounselOnSeeCounselsByUserOutput], { description: '상담들' })
  counsels: CounselOnSeeCounselsByUserOutput[];

  @Field(() => Int, { description: '총 개수' })
  totalCount: number;
}
