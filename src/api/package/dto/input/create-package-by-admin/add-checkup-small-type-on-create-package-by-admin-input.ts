import { Field, InputType, Int } from '@nestjs/graphql';
import {
  IsBoolean,
  IsInt,
  IsNumberString,
  IsOptional,
  Min,
  MinLength,
} from 'class-validator';

@InputType()
export class AddCheckupSmallTypeOnCreatePackageByAdminInput {
  @Field(() => Int, { description: '세부 항목 ID' })
  @IsInt({ message: '올바른 세부 항목 ID를 입력하세요.' })
  @Min(0, { message: '올바른 세부 항목 ID를 입력하세요.' })
  checkupSmallTypeId: number;

  @Field({ description: '가격', nullable: true })
  @IsNumberString({}, { message: '올바른 가격을 입력하세요.' })
  @MinLength(1, { message: '가격을 입력하세요.' })
  price: string;

  @Field(() => Boolean, { description: '매출 포함 여부', nullable: true })
  @IsOptional()
  @IsBoolean({ message: '올바른 매출 포함 여부를 입력하세요.' })
  isSales: boolean;
}
