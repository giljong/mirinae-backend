import { ArgsType, Field, Int } from '@nestjs/graphql';
import { IsDate, IsInt, IsOptional, IsString, Length } from 'class-validator';

@ArgsType()
export class CreateSimpleCounselArgs {
  @Field({ description: '상담 가능 시간' })
  @IsString({ message: '올바른 상담 가능 시간을 입력하세요.' })
  @Length(1, 20, { message: '올바른 상담 가능 시간을 입력하세요.' })
  counselTime: string;

  @Field(() => Date, { description: '1희망 일자' })
  @IsDate({ message: '올바른 1희망 일자를 입력하세요.' })
  desiredDate1: Date;

  @Field(() => Date, { description: '2희망 일자' })
  @IsDate({ message: '올바른 2희망 일자를 입력하세요.' })
  desiredDate2: Date;

  @Field({ description: '문의 사항' })
  @IsString({ message: '올바른 문의 사항을 입력하세요.' })
  @Length(1, 50, {
    message: '문의 사항은 50자 이내로 입력하세요.',
  })
  inquiry: string;

  @Field(() => Int, { description: '이벤트 ID', nullable: true })
  @IsOptional()
  @IsInt({ message: '올바른 이벤트 ID를 입력해주세요.' })
  eventId: number;
}
