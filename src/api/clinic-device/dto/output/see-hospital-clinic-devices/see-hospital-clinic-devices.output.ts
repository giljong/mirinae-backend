import { Field, ObjectType } from '@nestjs/graphql';
import { ClinicDevice } from 'src/models';

@ObjectType({ description: '병원별 의료 장비 목록 조회 output' })
export class SeeHospitalClinicDevicesOutput extends ClinicDevice {
  @Field(() => Boolean, { description: '진료 여부' })
  isActive: boolean;
}
