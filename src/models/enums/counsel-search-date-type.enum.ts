import { registerEnumType } from '@nestjs/graphql';

export enum CounselSearchDateType {
  DESIRE_DATE = 'DESIRE_DATE',
  FIXED_RESERVATION_DATE = 'FIXED_RESERVATION_DATE',
  CREATED_AT = 'CREATED_AT',
}

registerEnumType(CounselSearchDateType, {
  name: 'CounselSearchDateType',
  description: '상담 검색 날짜 종류',
});
