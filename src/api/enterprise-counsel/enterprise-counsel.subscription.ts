import { Int, Resolver, Subscription } from '@nestjs/graphql';
import { EnterpriseCounsel } from 'src/models';
import { PubSub } from 'graphql-subscriptions';
import { Inject } from '@nestjs/common';

@Resolver(() => EnterpriseCounsel)
export class EnterpriseCounselSubscription {
  constructor(@Inject('PUB_SUB') private readonly pubSub: PubSub) {}

  @Subscription(() => Int, {
    description: '기업/단체 상담 미확인 개수 구독',
    resolve: (value) => value,
  })
  seeCountNotConfirmedEnterpriseCounselSub() {
    return this.pubSub.asyncIterator(
      'seeCountNotConfirmedEnterpriseCounselSub',
    );
  }
}
