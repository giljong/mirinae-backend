import { ArgsType, Field, Int } from '@nestjs/graphql';
import {
  IsDate,
  IsEnum,
  IsInt,
  IsOptional,
  IsString,
  MaxLength,
  Min,
} from 'class-validator';
import { CounselStatusType } from 'src/models';

@ArgsType()
export class CreateCounselStatusArgs {
  @Field(() => Int, { description: '상담 ID' })
  @IsInt({
    message: '올바른 상담 ID 값이 아닙니다.',
  })
  @Min(0, { message: '올바른 상담 ID를 입력하세요.' })
  counselId: number;

  @Field(() => CounselStatusType, { description: '상담 상태' })
  @IsEnum(CounselStatusType, {
    message: '올바른 상담 상태 값이 아닙니다.',
  })
  type: CounselStatusType;

  @Field(() => String, { description: '상담 내용', nullable: true })
  @IsOptional()
  @IsString({ message: '올바른 상담 내용을 입력하세요.' })
  @MaxLength(200, { message: '상담 내용은 최대 200자 입니다.' })
  content: string;

  @Field({
    description: '예약 확정일',
    nullable: true,
  })
  @IsOptional()
  @IsDate({
    message: '올바른 예약 확정일을 입력하세요.',
  })
  fixedReservationDate: Date;
}
