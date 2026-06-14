import { Int, Resolver, Subscription } from '@nestjs/graphql';
import { Counsel, HospitalAdmin, Role } from 'src/models';
import { PubSub } from 'graphql-subscriptions';
import { Inject, UseGuards } from '@nestjs/common';
import {
  CurrentUser,
  HospitalAdminAuthGuard,
  Roles,
  RolesGuard,
} from 'src/common';

@Resolver(() => Counsel)
export class CounselSubscription {
  constructor(@Inject('PUB_SUB') private readonly pubSub: PubSub) {}

  @Subscription(() => Int, {
    description: '상담 대기 개수 구독',
    resolve: (value) => value,
  })
  seeCountWaitCounselSub() {
    return this.pubSub.asyncIterator('seeCountWaitCounselSub');
  }

  @Subscription(() => Int, {
    description: '상담 병원 전달 완료 개수 구독',
    resolve: (value) => value,
  })
  @UseGuards(HospitalAdminAuthGuard, RolesGuard)
  @Roles(Role.HOSPITAL_ADMIN)
  async seeCountTransferCompleteCounselSub(
    @CurrentUser() hospitalAdmin: HospitalAdmin,
  ) {
    return this.pubSub.asyncIterator(
      `seeCountTransferCompleteCounselSubBy${hospitalAdmin.hospital.id}`,
    );
  }
}
