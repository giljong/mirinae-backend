import { ArgsType, Field, Int } from '@nestjs/graphql';
import { Type } from 'class-transformer';
import {
  ArrayNotEmpty,
  IsArray,
  IsInt,
  Min,
  ValidateNested,
} from 'class-validator';
import { UpdateHospitalClinicTypesInput } from '../../input';

@ArgsType()
export class UpdateHospitalClinicTypesArgs {
  @Field(() => Int, { description: '병원 코드' })
  @IsInt({
    message: '올바른 병원 코드를 입력하세요.',
  })
  @Min(0, { message: '올바른 병원 코드를 입력하세요.' })
  code: number;

  @Field(() => [UpdateHospitalClinicTypesInput], {
    description: '진료 항목들',
  })
  @IsArray({ message: '올바른 진료 항목 배열을 입력하세요.' })
  @ArrayNotEmpty({ message: '진료 항목 배열을 입력하세요.' })
  @Type(() => UpdateHospitalClinicTypesInput)
  @ValidateNested()
  clinicTypes: UpdateHospitalClinicTypesInput[];
}
