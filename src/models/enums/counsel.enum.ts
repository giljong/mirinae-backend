import { registerEnumType } from '@nestjs/graphql';

export enum CounselType {
  SIMPLE = 'SIMPLE',
  SELECT = 'SELECT',
}

registerEnumType(CounselType, {
  name: 'CounselType',
  description: '상담 종류',
});
