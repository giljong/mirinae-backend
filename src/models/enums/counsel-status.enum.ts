import { registerEnumType } from '@nestjs/graphql';

export enum CounselStatusType {
  WAIT = 'WAIT',
  ONGOING = 'ONGOING',
  STAY = 'STAY',
  TRANSFER_COMPLETE = 'TRANSFER_COMPLETE',
  HOSPITAL_ONGOING = 'HOSPITAL_ONGOING',
  HOSPITAL_STAY = 'HOSPITAL_STAY',
  CANCEL = 'CANCEL',
  FIX_RESERVATION = 'FIX_RESERVATION',
  CANCEL_RESERVATION = 'CANCEL_RESERVATION',
  CHECKUP_COMPLETE = 'CHECKUP_COMPLETE',
}

registerEnumType(CounselStatusType, {
  name: 'CounselStatusType',
  description: '상담 상태',
});
