import { ArgsType, Field } from '@nestjs/graphql';
import { IsString } from 'class-validator';

@ArgsType()
export class CreateClinicDeviceArgs {
  @Field({ description: '의료 장비명' })
  @IsString({
    message: '올바른 의료 장비명를 입력하세요.',
  })
  name: string;
}
