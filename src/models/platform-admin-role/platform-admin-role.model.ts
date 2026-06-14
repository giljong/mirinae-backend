import { Field, Int, ObjectType } from '@nestjs/graphql';

@ObjectType({ description: '권한' })
export class PlatformAdminRole {
  @Field(() => Int, { description: '권한 ID' })
  id: number;

  @Field({ description: '권한명' })
  name: string;

  @Field(() => Date, { description: '생성일' })
  createdAt: Date;

  @Field(() => Date, { description: '수정일' })
  updatedAt: Date;
}
