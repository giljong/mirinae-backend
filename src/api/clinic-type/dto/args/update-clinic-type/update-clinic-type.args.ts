import { ArgsType, Field, Int } from '@nestjs/graphql';
import { IsInt, IsOptional, IsString, Length } from 'class-validator';

@ArgsType()
export class UpdateClinicTypeArgs {
  @Field(() => Int, { description: '진료 항목 ID' })
  @IsInt({
    message: '올바른 진료 항목 ID를 입력하세요.',
  })
  id: number;

  @Field({
    description: '진료 항목명',
    nullable: true,
  })
  @IsOptional()
  @IsString({
    message: '올바른 진료 항목명을 입력하세요.',
  })
  @Length(1, 20, {
    message: '진료 항목명은 1~20자 내로 입력 가능합니다.',
  })
  name: string;
}
