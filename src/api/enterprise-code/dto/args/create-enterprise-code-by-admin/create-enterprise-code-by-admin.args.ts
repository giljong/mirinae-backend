import { ArgsType, Field } from '@nestjs/graphql';
import { Type } from 'class-transformer';
import {
  ArrayNotEmpty,
  IsArray,
  IsDate,
  ValidateNested,
} from 'class-validator';
import { CreateEnterpriseCodeByAdminInput } from '../../input';

@ArgsType()
export class CreateEnterpriseCodeByAdminArgs {
  @Field(() => [CreateEnterpriseCodeByAdminInput], {
    description: '기업 추천 코드 발급 (관리자)',
  })
  @IsArray({ message: '올바른 회원 이메일 배열을 입력하세요.' })
  @ArrayNotEmpty({ message: '회원 이메일을 입력하세요.' })
  @Type(() => CreateEnterpriseCodeByAdminInput)
  @ValidateNested()
  userEmails: CreateEnterpriseCodeByAdminInput[];

  @Field({
    description: '시작일',
  })
  @IsDate({
    message: '올바른 시작일을 입력하세요.',
  })
  startedAt: Date;

  @Field({
    description: '종료일',
  })
  @IsDate({
    message: '올바른 종료일을 입력하세요.',
  })
  endedAt: Date;
}
