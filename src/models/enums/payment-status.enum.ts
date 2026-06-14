import { registerEnumType } from '@nestjs/graphql';

export enum PaymentStatus {
  WAIT = 'WAIT', // 대기
  SUCCESS = 'SUCCESS', // 성공
  FAILURE = 'FAILURE', // 실패
  CANCEL = 'CANCEL', // 취소
}

registerEnumType(PaymentStatus, {
  name: 'PaymentStatus',
  description: '결제 상태',
});
