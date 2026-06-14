import { registerEnumType } from '@nestjs/graphql';

export enum GiftOrderKind {
  INDIVIDUAL = 'INDIVIDUAL',
  CORPORATION = 'CORPORATION',
}
registerEnumType(GiftOrderKind, {
  name: 'GiftOrderKind',
  description: '선물하기 종류',
  valuesMap: {
    INDIVIDUAL: { description: '개인' },
    CORPORATION: { description: '법인' },
  },
});
