import { Field, Int, ObjectType } from '@nestjs/graphql';
import { Event, Hospital, Package } from 'src/models';
@ObjectType({ description: '이벤트 조회 (관리자) output - 패키지' })
class PackageOnSeeEventsByPlatformAdmin extends Package {
  @Field(() => Hospital, { description: '병원' })
  hospital: Hospital;
}

@ObjectType({ description: '이벤트 조회 (관리자) output' })
class EventsOnSeeEventsByPlatformAdminOutput extends Event {
  @Field(() => [PackageOnSeeEventsByPlatformAdmin], {
    description: '패키지들',
  })
  packages: PackageOnSeeEventsByPlatformAdmin[];
}

@ObjectType({ description: '이벤트 조회 (관리자) output' })
export class SeeEventsByPlatformAdminOutput {
  @Field(() => [EventsOnSeeEventsByPlatformAdminOutput], {
    description: '이벤트들',
  })
  events: EventsOnSeeEventsByPlatformAdminOutput[];

  @Field(() => Int, { description: '총 개수' })
  totalCount: number;
}
