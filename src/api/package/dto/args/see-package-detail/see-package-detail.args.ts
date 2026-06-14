import { ArgsType, Field, Float, Int } from '@nestjs/graphql';
import { IsInt, IsNumber, IsOptional } from 'class-validator';

@ArgsType()
export class SeePackageDetailArgs {
  @Field(() => Int, { description: '패키지 ID' })
  @IsInt({
    message: '올바른 패키지 ID 값이 아닙니다.',
  })
  id: number;

  @Field(() => Float, { description: '위도 (latitude)', nullable: true })
  @IsOptional()
  @IsNumber(
    {},
    {
      message: '올바른 위도 (latitude) 값이 아닙니다.',
    },
  )
  latitude: number;

  @Field(() => Float, { description: '경도 (longitude)', nullable: true })
  @IsOptional()
  @IsNumber(
    {},
    {
      message: '올바른 경도 (longitude) 값이 아닙니다.',
    },
  )
  longitude: number;
}
