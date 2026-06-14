import { registerEnumType } from '@nestjs/graphql';

export enum HospitalImageKind {
  THUMBNAIL = 'THUMBNAIL',
  BANNER = 'BANNER',
}

registerEnumType(HospitalImageKind, {
  name: 'HospitalImageKind',
  description: '병원 이미지 종류',
});
