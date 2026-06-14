import { Field, Int, ObjectType } from '@nestjs/graphql';
import { PlatformAdmin, Reserver } from 'src/models';

@ObjectType({ description: '추가 예약자 목록 조회 (관리자) - output' })
export class SeeReserversByPlatformAdminOutput {
  @Field(() => [ReserverOnSeeReserversByPlatformAdmin], {
    description: '추가 예약자들',
  })
  reservers: [ReserverOnSeeReserversByPlatformAdmin];

  @Field(() => Int, { description: '총 개수' })
  totalCount: number;
}

@ObjectType({ description: '추가 예약자 목록 조회 (관리자) - output' })
export class ReserverOnSeeReserversByPlatformAdmin extends Reserver {
  @Field(() => PlatformAdmin, { description: '등록한 관리자', nullable: true })
  platformAdmin?: PlatformAdmin;
}
