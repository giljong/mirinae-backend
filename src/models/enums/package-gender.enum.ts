import { registerEnumType } from '@nestjs/graphql';

export enum PackageGender {
  MALE = 'MALE',
  FEMALE = 'FEMALE',
  UNISEX = 'UNISEX',
}

registerEnumType(PackageGender, {
  name: 'PackageGender',
  description: '패키지 성별',
});
