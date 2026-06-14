import { ArgsType, Field, Int } from '@nestjs/graphql';
import { IsInt, IsOptional, IsString, Length } from 'class-validator';

@ArgsType()
export class UpdatePolicyCategoryByPlatformAdminArgs {
  @Field(() => Int, { description: '약관 종류 ID' })
  @IsInt({ message: '올바른 약관 종류 ID를 입력하세요.' })
  id: number;

  @Field({ description: '약관 종류 이름' })
  @IsString({ message: '올바른 약관 종류 이름을 입력하세요.' })
  @Length(1, 50, { message: '약관 종류 이름은 1~50자 이내로 입력 가능합니다.' })
  name: string;

  @Field(() => [String], { description: '약관 위치 ', nullable: true })
  @IsOptional()
  @IsString({ message: '올바른 약관 위치를 입력하세요.', each: true })
  kinds: string[];
}
