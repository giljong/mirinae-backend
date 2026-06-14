import { Field, Int, ObjectType } from '@nestjs/graphql';
import { Event, Hospital, Package } from 'src/models';

@ObjectType({ description: '이벤트 조회 (사용자) output' })
class EventsOnSeeEventsByUserOutput extends Event {
  @Field(() => [Package], {
    description: '패키지들',
  })
  packages: Package[];

  @Field(() => Hospital, { description: '병원' })
  hospital: Hospital;
}

@ObjectType({ description: '이벤트 조회 (사용자) output' })
export class SeeEventsByUserOutput {
  @Field(() => [EventsOnSeeEventsByUserOutput], {
    description: '이벤트들',
  })
  events: EventsOnSeeEventsByUserOutput[];

  @Field(() => Int, { description: '총 개수' })
  totalCount: number;
}
