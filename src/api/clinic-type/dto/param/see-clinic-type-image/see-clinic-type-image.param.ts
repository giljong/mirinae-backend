import { IsString, Length } from 'class-validator';
import { IsFileName } from 'src/common';

export class SeeClinicTypeImageParam {
  @IsString({ message: '올바른 파일명을 입력하세요.' })
  @Length(1, 100, { message: '파일명은 1~100자 내로 입력하세요.' })
  @IsFileName(
    { mime: ['gif', 'jpeg', 'jpg', 'png'] },
    {
      message:
        '상품 파일은 .gif, .jpeg, .jpg, .png 형식의 파일만 입력 가능합니다.',
    },
  )
  name: string;
}
