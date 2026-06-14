import { Field, InputType, Int } from '@nestjs/graphql';
import { IsBoolean, IsInt } from 'class-validator';

@InputType()
export class UpdateHospitalClinicDevicesInput {
  @Field(() => Int, { description: '의료 장비 ID' })
  @IsInt({
    message: '올바른 의료 장비 ID를 입력하세요.',
  })
  id: number;

  @Field({
    description: '진료 여부',
  })
  @IsBoolean({
    message: '올바른 진료 여부를 입력하세요.',
  })
  isActive: boolean;
}
