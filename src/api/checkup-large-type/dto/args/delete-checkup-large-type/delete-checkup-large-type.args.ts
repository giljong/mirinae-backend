import { ArgsType, Field, Int } from '@nestjs/graphql';

@ArgsType()
export class DeleteCheckupLargeTypeArgs {
  @Field(() => Int, { description: '검진 대분류 ID' })
  id: number;
}
