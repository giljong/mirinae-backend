import { Field, InputType, Int } from '@nestjs/graphql';
import { IsInt, Min } from 'class-validator';

@InputType()
export class CheckupSmallTypeOnUpdatePackageByAdminInput {
  @Field(() => Int, { description: '세부 항목 ID' })
  @IsInt({ message: '올바른 세부 항목 ID를 입력하세요.' })
  @Min(0, { message: '올바른 세부 항목 ID를 입력하세요.' })
  checkupSmallTypeId: number;
}
