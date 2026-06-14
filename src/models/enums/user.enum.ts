import { registerEnumType } from '@nestjs/graphql';

export enum LoginKind {
  EMAIL = 'EMAIL',
  NAVER = 'NAVER',
  FACEBOOK = 'FACEBOOK',
  GOOGLE = 'GOOGLE',
  KAKAO = 'KAKAO',
  APPLE = 'APPLE',
}

registerEnumType(LoginKind, {
  name: 'LoginKind',
  description: '로그인 종류',
});
