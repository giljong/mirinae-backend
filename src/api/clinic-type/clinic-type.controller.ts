import {
  BadRequestException,
  Get,
  NotFoundException,
  Param,
  Res,
} from '@nestjs/common';
import { Controller } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
  ApiCreatedResponse,
  ApiOperation,
  ApiParam,
  ApiTags,
} from '@nestjs/swagger';
import { FileService } from 'src/services';
import { MimeObj } from 'src/utils';
import { SeeClinicTypeImageParam } from './dto/param';

@Controller('clinic-type')
@ApiTags('진료 항목 API')
export class ClinicTypeController {
  constructor(
    private readonly fileService: FileService,
    private readonly configService: ConfigService,
  ) {}

  @Get('image/:name')
  @ApiOperation({
    summary: '진료 항목 이미지 보기 API',
    description: '진료 항목 이미지 보기',
  })
  @ApiCreatedResponse({
    description: '진료 항목 이미지를 가져온다.',
  })
  @ApiParam({
    name: 'name',
    required: true,
    description: '진료 항목 이미지 파일명',
  })
  async seeBannerImage(@Param() param: SeeClinicTypeImageParam, @Res() res) {
    const fileName = param.name;

    const fileExtension = fileName.slice(fileName.lastIndexOf('.') + 1);

    const bucket = this.configService.get('CLINIC_TYPE_IMAGES_BUCKET');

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
          message: '존재하지 않는 진료 항목 이미지 입니다.',
        });
      });
  }
}
