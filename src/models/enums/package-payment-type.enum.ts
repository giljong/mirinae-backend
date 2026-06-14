import { registerEnumType } from '@nestjs/graphql';

export enum PackagePaymentType {
  ADVANCE = 'ADVANCE',
  ONSITE = 'ONSITE',
  DEFER = 'DEFER',
}
registerEnumType(PackagePaymentType, {
  name: 'PackagePaymentType',
  description: '결제 방식',
  valuesMap: {
    ADVANCE: { description: '사전 결제' },
    ONSITE: { description: '현장 결제' },
    DEFER: { description: '후불 결제' },
  },
});
