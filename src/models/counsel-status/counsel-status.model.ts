import { Field, Int, ObjectType } from '@nestjs/graphql';
import { Counsel, HospitalAdmin, PlatformAdmin } from '..';
import { CounselStatusType } from '../enums';

@ObjectType({ description: '상담 현황' })
export class CounselStatus {
  @Field(() => Int, { description: '상담 현황 ID' })
  id: number;

  @Field(() => CounselStatusType, { description: '상담 종류' })
  type: CounselStatusType;

  @Field(() => Boolean, { description: '스케쥴러 변경여부' })
  isAuto: Boolean;

  @Field({ description: '상담 내용', nullable: true })
  content?: string;

  @Field(() => Date, { description: '생성일' })
  createdAt: Date;

  @Field(() => Date, { description: '수정일' })
  updatedAt: Date;

  // 상담
  counsel: Counsel;

  // 플랫폼 관리자
  platformAdmin?: PlatformAdmin;

  // 병원 관리자
  hospitalAdmin?: HospitalAdmin;
}
