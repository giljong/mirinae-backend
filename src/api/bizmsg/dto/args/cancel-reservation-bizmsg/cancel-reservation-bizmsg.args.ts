import { ArgsType, Field } from '@nestjs/graphql';
import { IsNumberString, IsString } from 'class-validator';

@ArgsType()
export class CancelReservationBizmsgArgs {
  @Field({ description: '전화 번호' })
  @IsNumberString({}, { message: '올바른 전화 번호를 입력해야 합니다.' })
  phone: string;

  @Field({ description: '이름' })
  @IsString({ message: '올바른 이름를 입력해야 합니다.' })
  name: string;

  @Field({ description: '예약 확정일' })
  @IsString({ message: '올바른 예약 확정일을 입력해야 합니다.' })
  fixedReservationDate: string;

  @Field({ description: '병원명' })
  @IsString({ message: '올바른 병원명을 입력해야 합니다.' })
  hospitalName: string;

  @Field({ description: '패키지명' })
  @IsString({ message: '올바른 패키지명을 입력해야 합니다.' })
  packageName: string;
}
