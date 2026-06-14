import { ArgsType, Field } from '@nestjs/graphql';
import { IsString } from 'class-validator';

@ArgsType()
export class seePrivacyBizmsgTtlCheckArgs {
  @Field({ description: '암호화된 사용자 정보' })
  @IsString({ message: '올바른 사용자 정보를 입력하세요.' })
  encUserInfo: string;
}
