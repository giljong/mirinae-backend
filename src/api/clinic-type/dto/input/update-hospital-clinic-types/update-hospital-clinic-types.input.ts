import { Field, InputType, Int } from '@nestjs/graphql';
import { IsBoolean, IsInt } from 'class-validator';

@InputType()
export class UpdateHospitalClinicTypesInput {
  @Field(() => Int, { description: '진료 항목 ID' })
  @IsInt({
    message: '올바른 진료 항목 ID를 입력하세요.',
  })
  id: number;

  @Field({
    description: '진료 여부',
  })
  @IsBoolean({ message: '올바른 진료 여부를 입력하세요.' })
  isActive: boolean;
}
