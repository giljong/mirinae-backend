import { Field, ObjectType } from '@nestjs/graphql';
import { ClinicType } from 'src/models';

@ObjectType({ description: '병원별 진료 항목 조회 output' })
export class SeeHospitalClinicTypesOutput extends ClinicType {
  @Field(() => Boolean, { description: '진료 여부' })
  isActive: boolean;
}
