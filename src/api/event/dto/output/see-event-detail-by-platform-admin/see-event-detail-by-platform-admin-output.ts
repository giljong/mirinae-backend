import { Field, ObjectType } from '@nestjs/graphql';
import { Event, Hospital, Package } from 'src/models';

@ObjectType({ description: '이벤트 상세 조회 (관리자) output' })
export class SeeEventDetailByPlatformAdminOutput extends Event {
  @Field(() => [PackageOnSeeEventDetailByPlatformAdminOutput], {
    description: '패키지들',
  })
  packages: PackageOnSeeEventDetailByPlatformAdminOutput[];
}

@ObjectType({ description: '이벤트 상세 조회 (관리자) - 패키지' })
class PackageOnSeeEventDetailByPlatformAdminOutput extends Package {
  @Field(() => Hospital, { description: '병원' })
  hospital: Hospital;
}
