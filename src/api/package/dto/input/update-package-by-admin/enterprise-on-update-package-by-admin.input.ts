import { Field, InputType } from '@nestjs/graphql';
import { IsString, MinLength } from 'class-validator';

@InputType({ description: '패키지 등록 (관리자) input' })
export class EnterpriseOnUpdatePackageByAdminInput {
  @Field({ description: '기업 ID' })
  @IsString({ message: '올바른 기업 ID를 입력하세요.' })
  @MinLength(1, { message: '기업 ID는 최소 1자 입니다.' })
  id: string;
}
