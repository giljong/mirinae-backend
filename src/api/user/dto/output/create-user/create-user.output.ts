import { Field, ObjectType } from '@nestjs/graphql';

@ObjectType({ description: '회원 생성 - output' })
export class CreateUserOutput {
  @Field({ description: '회원가입 한 이메일' })
  email: string;

  @Field({ description: '추가 예약자로 등록한 사용자' })
  parent: string;

  @Field({ description: '회원가입 한 이름' })
  name: string;
}
