import { Field, Float, Int, ObjectType } from '@nestjs/graphql';
import { RedisPackage } from 'src/models';

@ObjectType({ description: '패키지 목록 조회 (사용자) - 패키지' })
class PackageOnSeePackagesByUserOutput extends RedisPackage {
  @Field(() => Float, { description: '거리 (km)' })
  distance: number;

  @Field(() => Int, { description: '기본 검사 개수' })
  packageBaseCount: number;

  @Field({ description: '썸네일 이미지 파일명', nullable: true })
  thumbnail: string;

  @Field({ description: '찜 여부' })
  isFavorite: boolean;

  @Field()
  viewCount: number;
}

@ObjectType({ description: '병원별 패키지 목록 조회(사용자)' })
class hospitalOnSeePackagesByUserOutput {
  @Field(() => Int, { description: '병원 코드' })
  code: number;
  @Field({ description: '병원 이름' })
  name: string;
  @Field({ description: '병원 주소' })
  address: string;
  @Field(() => Float, { description: '거리' })
  distance: number;
  @Field({ description: '병원 상세 주소' })
  addressDetail: string;
  @Field({ description: '병원 썸네일' })
  thumbnail: string;
  @Field(() => Int, { description: '여성 진료수' })
  femaleCount: number;
  @Field(() => Int, { description: '남성 진료수' })
  maleCount: number;
  @Field(() => Int, { description: '종합 진료수' })
  neutralCount: number;
  @Field(() => Int, { description: '전체 진료수' })
  allCount: number;
}

@ObjectType({ description: '패키지 목록 조회 (사용자)' })
export class SeePackagesByUserOutput {
  @Field(() => [PackageOnSeePackagesByUserOutput], {
    description: '패키지들',
    nullable: true,
  })
  packages: PackageOnSeePackagesByUserOutput[];

  @Field(() => [hospitalOnSeePackagesByUserOutput], {
    description: '병원 목록 조회 (사용자)',
    nullable: true,
  })
  hospitals: hospitalOnSeePackagesByUserOutput[];

  @Field(() => Int, { description: '총 개수' })
  totalCount: number;
}
