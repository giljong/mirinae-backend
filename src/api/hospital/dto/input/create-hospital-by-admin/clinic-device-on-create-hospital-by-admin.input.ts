import { Field, InputType, Int } from '@nestjs/graphql';
import { IsInt } from 'class-validator';

@InputType({ description: '병원 생성 (관리자) - 의료 장비 input' })
export class ClinicDeviceOnCreateHospitalByAdminInput {
  @Field(() => Int, { description: '의료 장비 ID' })
  @IsInt({
    message: '올바른 의료 장비 ID를 입력하세요.',
  })
  id: number;
}
