import { ArgsType, Field } from '@nestjs/graphql';
import { IsString, MinLength } from 'class-validator';

@ArgsType()
export class SeeEnterpriseDetailByAdminArgs {
  @Field({ description: '기업 ID' })
  @IsString({
    message: '올바른 기업 ID 값을 입력하세요.',
  })
  @MinLength(1, {
    message: '기업 ID 를 입력하세요.',
  })
  id: string;
}
