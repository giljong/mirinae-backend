import { Field, ObjectType } from '@nestjs/graphql';
import { Hospital, Package } from 'src/models';

@ObjectType({ description: '특정 기업의 패키지 목록 조회 output' })
export class SeeEnterprisePackagesOutput extends Package {
  @Field(() => Hospital, { description: '병원' })
  hospital: Hospital;
}
