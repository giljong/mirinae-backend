import { Field, InputType, Int } from '@nestjs/graphql';
import { IsInt, Min } from 'class-validator';

@InputType({ description: '상담 생성 (관리자) input - 세부 항목' })
export class ListOnCreateCounselByPlatformAdminInput {
  @Field(() => Int, { description: '세부 항목 ID' })
  @IsInt({ message: '올바른 세부 항목 ID를 입력하세요.' })
  @Min(0, { message: '올바른 세부 항목 ID를 입력하세요.' })
  checkupSmallTypeId: number;
}
