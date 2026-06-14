import { registerEnumType } from '@nestjs/graphql';

export enum PackageSortStandard {
  DISTANCE = 'DISTANCE', // 거리순
  PRICE = 'PRICE', // 가격순
  VIEW = 'VIEW', // 조회순
}

registerEnumType(PackageSortStandard, {
  name: 'PackageSortStandard',
  description: '패키지 검색 조건',
});
