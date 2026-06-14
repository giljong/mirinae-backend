import { ArgsType, Field, Int } from '@nestjs/graphql';
import { IsInt, IsOptional, IsString, Length } from 'class-validator';

@ArgsType()
export class UpdateClinicDeviceArgs {
  @Field(() => Int, { description: '의료 장비 ID' })
  @IsInt({
    message: '올바른 의료 장비 ID를 입력하세요.',
  })
  id: number;

  @Field({
    description: '의료 장비명',
    nullable: true,
  })
  @IsOptional()
  @IsString({
    message: '올바른 의료 장비명을 입력하세요.',
  })
  @Length(1, 20, {
    message: '의료 장비명은 1~20자 내로 입력 가능합니다.',
  })
  name: string;
}
