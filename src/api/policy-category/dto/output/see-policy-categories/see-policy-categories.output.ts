import { Field, ObjectType } from '@nestjs/graphql';
import { PolicyCategory } from 'src/models';

@ObjectType({ description: '약관 종류 조회 output' })
export class SeePolicyCategoriesOutput extends PolicyCategory {
  @Field(() => [String], { description: '약관 위치 배열', nullable: true })
  kinds: string[];
}
