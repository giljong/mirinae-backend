import { ArgsType, Field, Float, Int } from '@nestjs/graphql';
import { IsInt, IsNumber, Max, Min } from 'class-validator';

@ArgsType()
export class SeeCurrentPackagesArgs {
  @Field(() => Float, { description: '위도' })
  @IsNumber({}, { message: '올바른 위도 값을 입력하세요.' })
  @Min(-85.05112878, { message: '위도는 최소 -85.05112878도 입니다.' })
  @Max(85.05112878, { message: '위도는 최대 85.05112878도 입니다.' })
  latitude: number;

  @Field(() => Float, { description: '경도' })
  @IsNumber({}, { message: '올바른 경도 값을 입력하세요.' })
  @Min(-180, { message: '경도는 최소 -180도 입니다.' })
  @Max(180, { message: '경도는 최대 180도 입니다.' })
  longitude: number;

  @Field(() => Int, { description: '가져올 개수' })
  @IsInt({
    message: '올바른 take 값이 아닙니다.',
  })
  @Min(0, { message: 'take 값은 0 이상으로 입력하세요.' })
  @Max(1000, {
    message: 'take 값은 1,000 이하로 입력하세요.',
  })
  take: number;

  @Field(() => Int, { description: '시작할 지점' })
  @IsInt({
    message: '올바른 skip 값이 아닙니다.',
  })
  @Min(0, { message: 'take 값은 0 이상으로 입력하세요.' })
  skip: number;
}
