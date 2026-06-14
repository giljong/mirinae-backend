import { Field, InputType, Int } from '@nestjs/graphql';
import { IsInt, IsOptional } from 'class-validator';

@InputType()
export class PriceOnSeePackageByUserInput {
  @Field(() => Int, { description: '최소 가격' })
  @IsInt({ message: '올바른 최소 가격을 입력하세요' })
  startPrice: number;

  @Field(() => Int, { description: '최대 가격', nullable: true })
  @IsInt({ message: '올바른 최대 가격을 입력하세요' })
  @IsOptional()
  endPrice: number;
}
