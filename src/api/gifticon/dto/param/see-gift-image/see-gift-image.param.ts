import { IsString, Length } from 'class-validator';

export class SeeGiftImageParam {
  @IsString({ message: '올바른 파일명을 입력하세요.' })
  @Length(1, 100, { message: '파일명은 1~100자 내로 입력하세요.' })
  name: string;
}
