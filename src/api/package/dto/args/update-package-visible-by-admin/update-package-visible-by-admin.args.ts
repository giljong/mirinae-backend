import { ArgsType, Field, Int } from '@nestjs/graphql';
import { IsBoolean, IsInt, Min } from 'class-validator';

@ArgsType()
export class UpdatePackageVisibleByAdminArgs {
  @Field(() => Int, { description: '패키지 ID' })
  @IsInt({ message: '올바른 패키지 ID 를 입력하세요.' })
  @Min(0, { message: '올바른 패키지 ID 를 입력하세요.' })
  id: number;

  @Field({ description: '예약 가능 여부' })
  @IsBoolean({ message: '올바른 예약 가능 여부를 입력하세요.' })
  isVisible: boolean;
}
