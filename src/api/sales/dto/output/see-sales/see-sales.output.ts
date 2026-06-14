import { Field, Int, ObjectType } from '@nestjs/graphql';
import {
  Counsel,
  Enterprise,
  Hospital,
  Package,
  PersonalInfo,
  Reserver,
  User,
} from 'src/models';

@ObjectType({ description: '매출 목록 조회 (관리자) output - 병원' })
class HospitalOnSeeSalesOutput extends Package {
  @Field(() => Hospital, { description: '병원' })
  hospital: Hospital;

  @Field(() => [Enterprise], { description: '기업들', nullable: true })
  enterprises: Enterprise[];
}

@ObjectType({ description: '매출 목록 조회 (관리자) output - 회원' })
class UserOnSeeSalesOutput extends User {
  @Field(() => PersonalInfo, { description: '사용자 정보' })
  personalInfo: PersonalInfo;
}

@ObjectType({ description: '매출 목록 조회 (관리자) output - 패키지' })
class PackageOnSeeSalesOutput extends Counsel {
  @Field(() => HospitalOnSeeSalesOutput, { description: '매출 목록' })
  package: HospitalOnSeeSalesOutput;

  @Field({ description: '정산 금액' })
  calculated: string;

  @Field(() => UserOnSeeSalesOutput, { description: '회원', nullable: true })
  user: UserOnSeeSalesOutput;

  @Field(() => Reserver, { description: '제3자 예약', nullable: true })
  reserver: Reserver;

  @Field({ description: '정산 미포함 추가검사 금액' })
  nonSalesAddPrice: string;
}

@ObjectType({ description: '매출 목록 조회 (관리자) output' })
export class SeeSalesOutput {
  @Field(() => [PackageOnSeeSalesOutput], { description: '매출 목록' })
  sales: PackageOnSeeSalesOutput[];

  @Field(() => Int, { description: '총 개수' })
  totalCount: number;
}
