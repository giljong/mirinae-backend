import {
  BadRequestException,
  Controller,
  Get,
  NotFoundException,
  Param,
  Res,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
  ApiCreatedResponse,
  ApiOperation,
  ApiParam,
  ApiTags,
} from '@nestjs/swagger';
import { FileService } from 'src/services';
import { MimeObj } from 'src/utils';
import { SeeHospitalImageParam } from './dto/param';

@Controller('hospital-image')
@ApiTags('병원 API')
export class HospitalImageController {
  constructor(
    private readonly fileService: FileService,
    private readonly configService: ConfigService,
  ) {}

  @Get('image/:name')
  @ApiOperation({
    summary: '병원 이미지 보기 API',
    description: '병원 이미지 보기',
  })
  @ApiCreatedResponse({
    description: '병원 이미지를 가져온다.',
  })
  @ApiParam({
    name: 'name',
    required: true,
    description: '병원 이미지 파일명',
  })
  async seeBannerImage(@Param() param: SeeHospitalImageParam, @Res() res) {
    const fileName = param.name;

    const fileExtension = fileName.slice(fileName.lastIndexOf('.') + 1);

    const bucket = this.configService.get('HOSPITAL_IMAGES_BUCKET');

    return this.fileService
      .getFile(bucket, fileName)
      .then(async (result) => {
        // S3 v3 이슈
        const streamString = await result.Body.transformToString('base64');

        res.contentType(MimeObj[`${fileExtension}`]);

        res.end(streamString, 'base64');

        return;
      })
      .catch(() => {
        throw new NotFoundException({
          message: '존재하지 않는 병원 이미지 입니다.',
        });
      });
  }
}
