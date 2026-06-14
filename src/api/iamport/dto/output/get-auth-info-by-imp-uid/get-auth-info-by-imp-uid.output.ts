import { Field, ObjectType } from '@nestjs/graphql';

@ObjectType({ description: 'imp_uid로 인증 정보 조회 output' })
export class GetAuthInfoByImpUidOutput {
  @Field(() => Boolean, { description: '인증여부' })
  certified: boolean;

  @Field({ description: '유니크 키' })
  uniqueKey: string;

  @Field({ description: '휴대폰 번호' })
  phone: string;

  @Field({ description: '이름' })
  name: string;

  @Field({ description: '성별' })
  gender: string;

  @Field({ description: '생일' })
  birthday: string;
}
