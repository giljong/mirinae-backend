import { InputType, Field, Int } from '@nestjs/graphql';
import { IsInt } from 'class-validator';

@InputType()
export class UpdateClinicTypeIndexInput {
  @Field(() => Int, { description: '진료항목 ID' })
  @IsInt({ message: '올바른 진료항목 ID를 입력하세요.' })
  id: number;
}
