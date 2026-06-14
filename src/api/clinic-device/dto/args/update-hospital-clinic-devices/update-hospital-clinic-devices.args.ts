import { ArgsType, Field, Int } from '@nestjs/graphql';
import { Type } from 'class-transformer';
import {
  ArrayNotEmpty,
  IsArray,
  IsInt,
  Min,
  ValidateNested,
} from 'class-validator';
import { UpdateHospitalClinicDevicesInput } from '../../input';

@ArgsType()
export class UpdateHospitalClinicDevicesArgs {
  @Field(() => Int, { description: '병원 코드' })
  @IsInt({
    message: '올바른 병원 코드를 입력하세요.',
  })
  @Min(0, { message: '올바른 병원 코드를 입력하세요.' })
  code: number;

  @Field(() => [UpdateHospitalClinicDevicesInput], {
    description: '의료 장비들',
  })
  @IsArray({ message: '올바른 의료 장비 배열을 입력하세요.' })
  @ArrayNotEmpty({ message: '의료 장비 배열을 입력하세요.' })
  @Type(() => UpdateHospitalClinicDevicesInput)
  @ValidateNested()
  clinicDevices: UpdateHospitalClinicDevicesInput[];
}
