import { ArgsType, Field } from '@nestjs/graphql';
import { IsOptional, IsString, MaxLength } from 'class-validator';

@ArgsType()
export class SeeSiDosArgs {
  @Field({
    description: '기업 추천 코드',
    nullable: true,
  })
  @IsOptional()
  @IsString({
    message: '올바른 기업 추천 코드를 입력하세요.',
  })
  @MaxLength(20, {
    message: '기업 추천 코드는 20자 내로 입력하세요.',
  })
  usableEnterpriseCode: string;
}
