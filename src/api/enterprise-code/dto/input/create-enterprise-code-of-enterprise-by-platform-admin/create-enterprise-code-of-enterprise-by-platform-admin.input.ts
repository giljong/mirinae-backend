import { InputType, Field } from '@nestjs/graphql';
import { IsString } from 'class-validator';

@InputType({ description: '기업들 추천 코드 발급 input' })
export class CreateEnterpriseCodeOfEnterpriseByPlatformAdminInput {
  @Field({ description: '기업 ID' })
  @IsString({
    message: '올바른 기업 ID를 입력하세요.',
  })
  id: string;
}
