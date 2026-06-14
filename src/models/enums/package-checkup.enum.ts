import { registerEnumType } from '@nestjs/graphql';

export enum PackageCheckupType {
  BASE = 'BASE',
  CHOICE = 'CHOICE',
  ADD = 'ADD',
}

registerEnumType(PackageCheckupType, {
  name: 'PackageCheckupType',
  description: '패키지 검사 종류',
});
