import { Field, InputType, Int } from '@nestjs/graphql';
import { IsInt, IsNumberString, Min, MinLength } from 'class-validator';

@InputType()
export class AddCheckupSmallTypeOnUpdatePackageByAdminInput {
  @Field(() => Int, { description: '세부 항목 ID' })
  @IsInt({ message: '올바른 세부 항목 ID를 입력하세요.' })
  @Min(0, { message: '올바른 세부 항목 ID를 입력하세요.' })
  checkupSmallTypeId: number;

  @Field({ description: '가격', nullable: true })
  @IsNumberString({}, { message: '올바른 가격을 입력하세요.' })
  @MinLength(1, { message: '가격을 입력하세요.' })
  price: string;
}
