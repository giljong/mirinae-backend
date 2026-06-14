import { ArgsType, Field } from '@nestjs/graphql';
import { Type } from 'class-transformer';
import {
  ArrayNotEmpty,
  IsArray,
  IsDate,
  ValidateNested,
} from 'class-validator';
import { CreateEnterpriseCodeOfEnterpriseByPlatformAdminInput } from '../../input';

@ArgsType()
export class CreateEnterpriseCodeOfEnterpriseByPlatformAdminArgs {
  @Field(() => [CreateEnterpriseCodeOfEnterpriseByPlatformAdminInput], {
    description: '기업 ID 배열',
  })
  @IsArray({ message: '올바른 기업 ID 배열을 입력하세요.' })
  @ArrayNotEmpty({ message: '기업 ID 배열을 입력하세요.' })
  @Type(() => CreateEnterpriseCodeOfEnterpriseByPlatformAdminInput)
  @ValidateNested()
  enterpriseIds: CreateEnterpriseCodeOfEnterpriseByPlatformAdminInput[];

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
