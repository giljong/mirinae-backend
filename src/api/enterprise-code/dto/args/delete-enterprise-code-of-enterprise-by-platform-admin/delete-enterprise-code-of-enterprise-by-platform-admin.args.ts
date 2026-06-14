import { ArgsType, Field } from '@nestjs/graphql';
import { ArrayNotEmpty, IsArray } from 'class-validator';

@ArgsType()
export class DeleteEnterpriseCodeOfEnterpriseByPlatformAdminArgs {
  @Field(() => [String], { description: '기업 ID들' })
  @IsArray({ message: '올바른 기업 ID를 입력하세요.' })
  @ArrayNotEmpty({ message: '기업 ID를 입력하세요.' })
  ids: string[];
}
