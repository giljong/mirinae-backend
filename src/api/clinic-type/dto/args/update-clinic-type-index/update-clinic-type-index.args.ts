import { ArgsType, Field } from '@nestjs/graphql';
import { Type } from 'class-transformer';
import { ArrayNotEmpty, IsArray, ValidateNested } from 'class-validator';
import { UpdateClinicTypeIndexInput } from '../../input';

@ArgsType()
export class UpdateClinicTypeIndexArgs {
  @Field(() => [UpdateClinicTypeIndexInput], {
    description: '진료항목 ID 배열',
  })
  @IsArray({ message: '올바른 진료항목 ID 배열을 입력하세요.' })
  @ArrayNotEmpty({ message: '진료항목 ID 배열을 입력하세요.' })
  @Type(() => UpdateClinicTypeIndexInput)
  @ValidateNested()
  clinicTypes: UpdateClinicTypeIndexInput[];
}
