import { registerEnumType } from '@nestjs/graphql';

export enum MessageTopic {
  ALL_USER = 'ALL_USER', // 전체발송
}

registerEnumType(MessageTopic, {
  name: 'MessageTopic',
  description: 'FCM 메세지 토픽',
});
