import { registerEnumType } from '@nestjs/graphql';

export enum CheckupType {
  BRAIN = 'BRAIN',
  DIGESTION = 'DIGESTION',
  HEART = 'HEART',
  ACCOMMODATION = 'ACCOMMODATION',
}

registerEnumType(CheckupType, {
  name: 'CheckupType',
  description: '검진 종류',
});
