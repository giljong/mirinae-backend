import { ArgsType, Field } from '@nestjs/graphql';
import { ArrayNotEmpty, IsArray } from 'class-validator';
import { DeleteUserEnterpriseCodeByPlatformAdminInput } from '../../input';

@ArgsType()
export class DeleteUserEnterpriseCodeByPlatformAdminArgs {
  @Field(() => [DeleteUserEnterpriseCodeByPlatformAdminInput], {
    description: '유저 이메일, 추천코드 배열',
  })
  @IsArray({
    message: '올바른 이메일,추천코드 배열을 입력하세요.',
  })
  @ArrayNotEmpty({
    message: '이메일,추천코드 배열을 입력하세요.',
  })
  userCodeInfos: DeleteUserEnterpriseCodeByPlatformAdminInput[];
}
