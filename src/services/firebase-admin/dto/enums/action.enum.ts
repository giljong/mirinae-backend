import { registerEnumType } from '@nestjs/graphql';

export enum MessageAction {
  HOME = 'HOME', // 홈
}

registerEnumType(MessageAction, {
  name: 'MessageAction',
  description: 'FCM 액션명칭',
});
