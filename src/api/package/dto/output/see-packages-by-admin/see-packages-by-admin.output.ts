import { Field, Int, ObjectType } from '@nestjs/graphql';
import { Hospital, Package } from 'src/models';

@ObjectType({ description: '패키지 목록 조회 (관리자) output' })
class PackageOnSeePackagesByAdminOutput extends Package {
  @Field(() => Hospital, { description: '병원' })
  hospital: Hospital;
}

@ObjectType({ description: '패키지 목록 조회 (관리자) output' })
export class SeePackagesByAdminOutput {
  @Field(() => [PackageOnSeePackagesByAdminOutput], { description: '패키지들' })
  packages: PackageOnSeePackagesByAdminOutput[];

  @Field(() => Int, { description: '총 개수' })
  totalCount: number;
}
