import { registerEnumType } from '@nestjs/graphql';

export enum ViewBy {
  PACKAGE = 'PACKAGE',
  HOSPITAL = 'HOSPITAL',
}

registerEnumType(ViewBy, {
  name: 'ViewBy',
  description: '보기 기준',
});
