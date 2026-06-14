import { ObjectType, Float, Int, Field } from '@nestjs/graphql';
import { RedisPackage } from 'src/models';

@ObjectType({ description: '내 찜 패키지 목록 조회 (회원) - 패키지' })
class PackageOnSeeMyFavoritePackagesByUserOutput extends RedisPackage {
  @Field(() => Float, { description: '거리 (km)' })
  distance: number;

  @Field(() => Int, { description: '기본 검사 개수' })
  packageBaseCount: number;

  @Field({ description: '썸네일 이미지 파일명', nullable: true })
  thumbnail: string;

  @Field({ description: '찜 여부' })
  isFavorite: boolean;
}

@ObjectType({ description: '내 찜 패키지 목록 조회 (회원)' })
export class SeeMyFavoritePackagesByUserOutput {
  @Field(() => [PackageOnSeeMyFavoritePackagesByUserOutput], {
    description: '패키지들',
  })
  packages: PackageOnSeeMyFavoritePackagesByUserOutput[];

  @Field(() => Int, { description: '총 개수' })
  totalCount: number;
}
