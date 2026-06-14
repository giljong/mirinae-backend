import { registerEnumType } from '@nestjs/graphql';

export enum BannerPosition {
  TOP = 'TOP',
  HOME_POPUP = 'HOME_POPUP',
  BOTTOM = 'BOTTOM',
}

registerEnumType(BannerPosition, {
  name: 'BannerPosition',
  description: '배너 위치',
});
