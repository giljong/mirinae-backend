import { ArgsType, Field, Int } from '@nestjs/graphql';
import { IsInt, Min } from 'class-validator';

@ArgsType()
export class SeeHospitalClinicDevicesArgs {
  @Field(() => Int, { description: '병원 코드' })
  @IsInt({
    message: '올바른 병원 코드를 입력하세요.',
  })
  @Min(0, { message: '올바른 병원 코드를 입력하세요.' })
  code: number;
}
