import { ArgsType, Field, Int } from '@nestjs/graphql';
import { IsInt, IsNumberString, IsString, Length, Min } from 'class-validator';

@ArgsType()
export class UpdateCounselAddressByAdminArgs {
  @Field(() => Int, { description: '패키지 ID' })
  @IsInt({ message: '올바른 패키지 ID를 입력하세요.' })
  @Min(0, { message: '올바른 패키지 ID를 입력하세요.' })
  id: number;

  @Field({ description: '우편 번호' })
  @IsNumberString({}, { message: '올바른 우편 번호를 입력하세요.' })
  @Length(5, 6, {
    message: '우편번호는 5~6자 내로 입력하세요.',
  })
  zip: string;

  @Field({ description: '주소' })
  @IsString({ message: '올바른 주소를 입력하세요.' })
  @Length(1, 50, {
    message: '주소는 50자 이내로 입력하세요.',
  })
  address: string;

  @Field({ description: '상세 주소' })
  @IsString({ message: '올바른 상세 주소를 입력하세요.' })
  @Length(1, 50, {
    message: '상세 주소는 50자 이내로 입력하세요.',
  })
  addressDetail: string;
}
