import { Field, InputType, Int } from '@nestjs/graphql';
import { IsInt } from 'class-validator';

@InputType({ description: '병원 생성 (관리자) - 진료 항목 input' })
export class ClinicTypeOnCreateHospitalByAdminInput {
  @Field(() => Int, { description: '진료 항목 ID' })
  @IsInt({
    message: '올바른 진료 항목 ID를 입력하세요.',
  })
  id: number;
}
