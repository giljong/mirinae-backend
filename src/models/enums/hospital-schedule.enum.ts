import { registerEnumType } from '@nestjs/graphql';

export enum HospitalScheduleKind {
  UNABLE = 'UNABLE',
  SPECIFIC_UNABLE = 'SPECIFIC_UNABLE',
}

registerEnumType(HospitalScheduleKind, {
  name: 'HospitalScheduleKind',
  description: '예약 불가 종류',
});
