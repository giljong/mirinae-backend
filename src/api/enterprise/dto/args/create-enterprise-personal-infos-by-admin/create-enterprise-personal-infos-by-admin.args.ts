import { ArgsType, Field } from '@nestjs/graphql';
import { Type } from 'class-transformer';
import { ArrayNotEmpty, IsArray, ValidateNested } from 'class-validator';
import { CreateEnterprisePersonalInfosByAdminInput } from '../../input';

@ArgsType()
export class CreateEnterprisePersonalInfosByAdminArgs {
  @Field(() => [CreateEnterprisePersonalInfosByAdminInput], {
    description: '기업 사용자 정보들',
  })
  @IsArray({ message: '올바른 기업 사용자 정보를 입력하세요.' })
  @ArrayNotEmpty({ message: '기업 사용자 정보를 입력하세요.' })
  @Type(() => CreateEnterprisePersonalInfosByAdminInput)
  @ValidateNested()
  personalInfos: CreateEnterprisePersonalInfosByAdminInput[];
}
