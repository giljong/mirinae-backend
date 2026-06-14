import { Field, Float, Int, ObjectType } from '@nestjs/graphql';
import {
  ClinicDevice,
  ClinicType,
  HospitalAdmin,
  HospitalClass,
  HospitalImage,
  HospitalOfficeHour,
  HospitalSchedule,
  Package,
  SiDo,
} from '..';

@ObjectType({ description: '병원' })
export class Hospital {
  id: string;

  @Field({ description: '병원 코드' })
  code: number;

  @Field({ description: '요양 기관 기호', nullable: true })
  ykiho?: string;

  @Field({ description: '병원명' })
  name: string;

  @Field({ description: '우편번호' })
  zip: string;

  @Field({ description: '주소' })
  address: string;

  @Field({ description: '상세 주소' })
  addressDetail: string;

  @Field(() => Float, { description: '경도' })
  longitude: number;

  @Field(() => Float, { description: '위도' })
  latitude: number;

  @Field({ description: '전화번호' })
  phone: string;

  @Field({ description: '담당자명' })
  managerName: string;

  @Field({ description: '담당자 연락처' })
  managerPhone: string;

  @Field({ description: '제휴 여부' })
  isPartner: boolean;

  @Field(() => Date, { description: '제휴 일자', nullable: true })
  alliedAt: Date;

  @Field(() => Int, { description: '수수료(%)', nullable: true })
  fee?: number;

  @Field({ description: '병원 설명', nullable: true })
  description?: string;

  @Field({ description: '주차 안내', nullable: true })
  park?: string;

  @Field(() => Date, { description: '생성일' })
  createdAt: Date;

  @Field({ description: '부과세 여부' })
  isVat: boolean;

  // 시도
  siDo?: SiDo;

  // 병원 등급
  hospitalClass?: HospitalClass;

  // 병원 이미지
  hospitalImages?: HospitalImage[];

  // 진료 항목
  clinicTypes?: ClinicType[];

  // 의료 장비
  clinicDevices?: ClinicDevice[];

  // 예약 불가 일자
  hospitalSchedules?: HospitalSchedule[];

  // 진료 시간
  hospitalOfficeHour?: HospitalOfficeHour;

  // 병원 관리자
  hospitalAdmins?: HospitalAdmin[];

  packages?: Package[];
}
