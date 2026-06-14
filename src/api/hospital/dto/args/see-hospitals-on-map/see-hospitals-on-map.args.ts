import { ArgsType, Field, Float, Int } from '@nestjs/graphql';
import { IsBoolean, IsNumber, IsOptional, Max, Min } from 'class-validator';

@ArgsType()
export class SeeHospitalsOnMapArgs {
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

  @Field(() => Int, { description: '반경 (km)' })
  @IsNumber({}, { message: '올바른 반경 값을 입력하세요.' })
  @Min(-6000, { message: '반경은 최소 -6,000km 입니다.' })
  @Max(6000, { message: '반경은 최대 6,000km 입니다.' })
  radius: number;

  @Field(() => Boolean, { description: '병원 제휴 여부', nullable: true })
  @IsBoolean({ message: '올바른 제휴 여부를 입력하세요.' })
  @IsOptional()
  isPartner: boolean;
}
