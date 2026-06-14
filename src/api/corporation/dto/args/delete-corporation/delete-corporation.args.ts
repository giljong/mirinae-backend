import { ArgsType, Field } from '@nestjs/graphql';
import { IsString } from 'class-validator';

@ArgsType()
export class DeleteCorporationArgs {
  @Field({
    description: '법인 ID',
  })
  @IsString({ message: '올바른 법인 ID를 입력하세요.' })
  loginId: string;
}
