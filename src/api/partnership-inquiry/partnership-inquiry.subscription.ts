import { Int, Resolver, Subscription } from '@nestjs/graphql';
import { PartnershipInquiry } from 'src/models';
import { PubSub } from 'graphql-subscriptions';
import { Inject } from '@nestjs/common';

@Resolver(() => PartnershipInquiry)
export class PartnershipInquirySubscription {
  constructor(@Inject('PUB_SUB') private readonly pubSub: PubSub) {}

  @Subscription(() => Int, {
    description: '제휴문의 미답변 개수 구독',
    resolve: (value) => value,
  })
  seeCountNotConfirmedPartnershipInquirySub() {
    return this.pubSub.asyncIterator(
      'seeCountNotConfirmedPartnershipInquirySub',
    );
  }
}
