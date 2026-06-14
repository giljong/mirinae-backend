import { registerEnumType } from '@nestjs/graphql';

export enum OrderDirection {
  DESC = 'DESC',
  ASC = 'ASC',
}
registerEnumType(OrderDirection, {
  name: 'OrderDirection',
  description: '정렬 방향',
});
