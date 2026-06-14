import { Field, Float, Int, ObjectType } from '@nestjs/graphql';
import { Gender, RedisPackage } from 'src/models';

@ObjectType({ description: '특정 병원의 패키지 상세' })
export class SeeCurrentPackagesOutput {
  @Field(() => [PackageOnSeeCurrentPackagesOutput], {
    description: '실시간 상담내역 조회 - ouput',
  })
  packages: PackageOnSeeCurrentPackagesOutput[];

  @Field(() => Int, { description: '총 개수' })
  totalCount: number;
}

@ObjectType({ description: '실시간 예약 내역 조회 (사용자) - 패키지' })
class PackageOnSeeCurrentPackagesOutput extends RedisPackage {
  @Field(() => Int, { description: '패키지 id' })
  packageId: number;

  @Field(() => Int, { description: '연령대', nullable: true })
  age: number;

  @Field(() => Gender, { description: '성별' })
  userGender: Gender;

  @Field(() => Date, { description: '생성 시간' })
  createdAt: Date;

  @Field({ description: '사용자 이름' })
  userName: string;

  @Field(() => Float, { description: '거리 (km)' })
  distance: number;

  @Field(() => Int, { description: '기본 검사 개수' })
  packageBaseCount: number;

  @Field({ description: '썸네일 이미지 파일명', nullable: true })
  thumbnail: string;
}
