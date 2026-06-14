import { ArgsType, Field } from '@nestjs/graphql';
import { IsNumberString, IsOptional, IsString, Length } from 'class-validator';

@ArgsType()
export class UpdateUserInfoByUserArgs {
  @Field({ description: 'imp uid', nullable: true })
  @IsOptional()
  @IsString({ message: '올바른 impUid를 입력하세요.' })
  @Length(1, 100, { message: 'impUid는 최대 100자 내로 입력하세요.' })
  impUid: string;

  @Field({ description: '우편 번호', nullable: true })
  @IsOptional()
  @IsNumberString({}, { message: '올바른 우편 번호를 입력하세요.' })
  @Length(5, 6, {
    message: '우편번호는 5~6자 내로 입력하세요.',
  })
  zip: string;

  @Field({ description: '주소', nullable: true })
  @IsOptional()
  @IsString({ message: '올바른 주소를 입력하세요.' })
  @Length(1, 50, {
    message: '주소는 50자 이내로 입력하세요.',
  })
  address: string;

  @Field({ description: '상세 주소', nullable: true })
  @IsOptional()
  @IsString({ message: '올바른 상세 주소를 입력하세요.' })
  @Length(1, 50, {
    message: '상세 주소는 50자 이내로 입력하세요.',
  })
  addressDetail: string;
}
