import { Int, Resolver, Subscription } from '@nestjs/graphql';
import { Gifticon } from 'src/models';
import { PubSub } from 'graphql-subscriptions';
import { Inject } from '@nestjs/common';

@Resolver(() => Gifticon)
export class GifticonSubscription {
  constructor(@Inject('PUB_SUB') private readonly pubSub: PubSub) {}

  @Subscription(() => Int, {
    description: '환불 요청 대기 개수 구독',
    resolve: (value) => value,
  })
  seeRefundWaitCountSub() {
    return this.pubSub.asyncIterator('seeRefundWaitCountSub');
  }
}
