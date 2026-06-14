import { ArgsType, Field } from '@nestjs/graphql';
import { IsEnum, IsString, Length } from 'class-validator';
import { Role } from 'src/models';

@ArgsType()
export class ValidateArgs {
  @Field({ description: 'ID' })
  @IsString({
    message: '올바른 ID를 입력하세요.',
  })
  @Length(1, 100, {
    message: 'ID는 1~100자 내로 입력하세요.',
  })
  id: string;

  @Field(() => Role, { description: '권한' })
  @IsEnum(Role, {
    message: '올바른 권한이 아닙니다.',
  })
  role: Role;
}
