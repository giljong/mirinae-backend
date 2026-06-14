import { registerEnumType } from '@nestjs/graphql';

export enum RefundStatus {
  NONE = 'NONE',
  CANCEL_WAIT = 'CANCEL_WAIT',
  CANCEL_SUCCESS = 'CANCEL_SUCCESS',
  REFUND_WAIT = 'REFUND_WAIT',
  REFUND_SUCCESS = 'REFUND_SUCCESS',
}
registerEnumType(RefundStatus, {
  name: 'RefundStatus',
  description: '환불 상태',
  valuesMap: {
    NONE: { description: 'NONE' },
    CANCEL_WAIT: { description: '취소 요청' },
    CANCEL_SUCCESS: { description: '취소 완료' },
    REFUND_WAIT: { description: '환불 요청' },
    REFUND_SUCCESS: { description: '환불 요청' },
  },
});
