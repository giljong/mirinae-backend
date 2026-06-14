import { ArgsType, Field } from '@nestjs/graphql';
import { IsString, Length } from 'class-validator';

@ArgsType()
export class CreateClinicTypeArgs {
  @Field({
    description: '진료 항목명',
  })
  @IsString({
    message: '올바른 진료 항목명을 입력하세요.',
  })
  @Length(1, 20, {
    message: '진료 항목명은 1~20자 내로 입력 가능합니다.',
  })
  name: string;
}
