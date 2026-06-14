import { Field, Int, ObjectType } from '@nestjs/graphql';
import { SiDo } from 'src/models';

@ObjectType({ description: '시도 목록 조회 output' })
export class SeeSiDosOutput extends SiDo {
  @Field(() => Int, { description: '병원 수', nullable: true })
  hospitalCount: number;
}
