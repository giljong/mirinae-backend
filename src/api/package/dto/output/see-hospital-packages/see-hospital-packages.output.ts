import { Field, Int, ObjectType } from '@nestjs/graphql';
import { Enterprise, Package } from 'src/models';

@ObjectType({ description: '특정 병원의 패키지 목록 조회 output - 패키지' })
class PackageOnSeeHospitalPackagesOutput extends Package {
  @Field(() => [Enterprise], { description: '기업들', nullable: true })
  enterprises?: Enterprise[];

  @Field(() => Int, { description: '패키지 기본 검사 개수' })
  packageBaseCount: number;

  @Field(() => Int, { description: '패키지 선택 검사 제한 개수' })
  packageChoiceCount: number;

  @Field({ description: '패키지 썸네일 이미지', nullable: true })
  thumbnail: string;
}

@ObjectType({ description: '특정 병원의 패키지 목록 조회 output' })
export class SeeHospitalPackagesOutput {
  @Field(() => [PackageOnSeeHospitalPackagesOutput], {
    description: '패키지들',
  })
  packages: PackageOnSeeHospitalPackagesOutput[];

  @Field(() => Int, { description: '총 개수' })
  totalCount: number;
}
