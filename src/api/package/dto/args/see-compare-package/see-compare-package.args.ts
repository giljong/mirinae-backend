import { ArgsType, Field, Float } from '@nestjs/graphql';
import { IsNumber, Max, Min, MinLength } from 'class-validator';

@ArgsType()
export class SeeComparePackageArgs {
  @Field({ description: '검색어' })
  @MinLength(1)
  searchWord: string;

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
}
