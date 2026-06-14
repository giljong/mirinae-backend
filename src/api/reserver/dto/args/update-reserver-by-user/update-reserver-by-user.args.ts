import { ArgsType, Field, Int } from '@nestjs/graphql';
import {
  IsBoolean,
  IsDate,
  IsEmail,
  IsEnum,
  IsInt,
  IsNumberString,
  IsOptional,
  IsString,
  Length,
} from 'class-validator';
import { Gender } from 'src/models';

@ArgsType()
export class UpdateReserverByUserArgs {
  @Field(() => Int, { description: '추가 예약자 ID' })
  @IsInt({ message: '올바른 추가 예약자 ID를 입력하세요.' })
  id: number;

  @Field({ description: '이름', nullable: true })
  @IsOptional()
  @IsString({ message: '올바른 이름을 입력해주세요.' })
  @Length(1, 50, { message: '이름은 1~50자 내로 입력하세요.' })
  name: string;

  @Field({ description: '생년월일', nullable: true })
  @IsOptional()
  @IsDate({ message: '올바른 생년월일을 입력해주세요.' })
  birth: Date;

  @Field(() => Gender, { description: '성별', nullable: true })
  @IsOptional()
  @IsEnum(Gender, { message: '올바른 성별을 입력해주세요.' })
  gender: Gender;

  @Field({ description: '내/외국인 여부', nullable: true })
  @IsOptional()
  @IsBoolean({ message: '올바른 내/외국인 여부를 입력해주세요.' })
  isForeigner: boolean;

  @Field({ description: '예약자 구분', nullable: true })
  @IsOptional()
  @IsString({ message: '올바른 예약자 구분을 입력해주세요.' })
  @Length(1, 10, { message: '예약자 구분은 1~10자 내로 입력하세요. ' })
  relation: string;

  @Field({ description: '전화번호', nullable: true })
  @IsOptional()
  @IsNumberString({}, { message: '전화번호는 숫자만 입력해야합니다.' })
  @Length(1, 13, {
    message: '전화번호는 1~13자 내로 입력하세요.',
  })
  phone: string;

  @Field({ description: '이메일', nullable: true })
  @IsOptional()
  @IsEmail(
    {},
    {
      message: '올바른 이메일을 입력하세요.',
    },
  )
  email: string;
}
