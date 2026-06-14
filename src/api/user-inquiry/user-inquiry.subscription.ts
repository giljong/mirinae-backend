import { Int, Resolver, Subscription } from '@nestjs/graphql';
import { UserInquiry } from 'src/models';
import { PubSub } from 'graphql-subscriptions';
import { Inject } from '@nestjs/common';

@Resolver(() => UserInquiry)
export class UserInquirySubscription {
  constructor(@Inject('PUB_SUB') private readonly pubSub: PubSub) {}

  @Subscription(() => Int, {
    description: '1:1문의 미답변 개수 구독',
    resolve: (value) => value,
  })
  seeCountNotReplyUserInquirySub() {
    return this.pubSub.asyncIterator('seeCountNotReplyUserInquirySub');
  }
}
