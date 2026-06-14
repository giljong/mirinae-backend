import { registerEnumType } from '@nestjs/graphql';

export enum PackageType {
  NORMAL = 'NORMAL',
  BUSINESS = 'BUSINESS',
}

registerEnumType(PackageType, {
  name: 'PackageType',
  description: '패키지 종류',
});
