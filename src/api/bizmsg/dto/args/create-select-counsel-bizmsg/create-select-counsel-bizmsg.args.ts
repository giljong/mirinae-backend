import { ArgsType, Field } from '@nestjs/graphql';
import { IsNumberString, IsString } from 'class-validator';

@ArgsType()
export class CreateSelectCounselBizmsgArgs {
  @Field({ description: '전화번호' })
  @IsNumberString({}, { message: '올바른 전화번호를 입력해야 합니다.' })
  phone: string;

  @Field({ description: '고객명' })
  @IsString({ message: '올바른 고객명을 입력해야 합니다.' })
  name: string;

  @Field({ description: '병원명' })
  @IsString({ message: '올바른 병원명을 입력해야 합니다.' })
  hospitalName: string;
}
