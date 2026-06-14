import { Injectable } from '@nestjs/common';
import { SendMessageAllUserArgs, SendMessageOnTokenArgs } from './dto/args';
import * as admin from 'firebase-admin';
import { MessageAction, MessageTopic } from './dto/enums';

@Injectable()
export class FirebaseAdminService {
  // 특정 유저에게 메세지 발송
  async sendMessageOnToken({
    fcmToken,
    title,
    body,
    action = MessageAction.HOME,
  }: SendMessageOnTokenArgs) {
    const payload: admin.messaging.MessagingPayload = {
      // 백그라운드 메세지
      notification: { title, body, sound: 'default', badge: '0' },

      // 포그라운드 메세지
      data: {
        title,
        body,
        action,
      },
    };

    const options: admin.messaging.MessagingOptions = {
      priority: 'high',
      contentAvailable: true,
    };

    await admin.messaging().sendToDevice(fcmToken, payload, options);

    return true;
  }

  // 메세지 전체 발송
  async sendMessageAllUser({ title, body }: SendMessageAllUserArgs) {
    const message: admin.messaging.Message = {
      // 백그라운드 메세지
      notification: { title, body },

      // 포그라운드 메세지
      data: {
        title,
        body,
      },
      topic: MessageTopic.ALL_USER,
    };

    await admin.messaging().send(message);

    return true;
  }
}
