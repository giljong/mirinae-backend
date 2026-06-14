import { BadRequestException, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaClient } from '@prisma/client';
import { FileUpload } from 'graphql-upload';
import { FileService, PrismaService } from 'src/services';
import {
  CreateGiftFileArgs,
  DeleteGiftFileArgs,
  UpdateGiftFileArgs,
} from './dto/args';

@Injectable()
export class GiftFileService {
  private readonly prisma: PrismaClient;

  constructor(
    private readonly prismaService: PrismaService,
    private readonly configService: ConfigService,
    private readonly fileService: FileService,
  ) {
    this.prisma = this.prismaService.getInstance();
  }

  // 상품 이미지 생성 (관리자)
  async createGiftFile(data: CreateGiftFileArgs) {
    await this.prisma.giftFile.create({
      data,
    });

    return true;
  }

  // 상품 이미지 수정 (관리자)
  async updateGiftFile({ id, name }: UpdateGiftFileArgs) {
    await this.prisma.giftFile
      .findFirstOrThrow({ where: { id, isDelete: false } })
      .catch(() => {
        throw new BadRequestException({
          message: '존재하지 않는 상품 이미지 입니다.',
        });
      });

    await this.prisma.giftFile.update({
      where: {
        id,
      },
      data: { name },
    });

    return true;
  }

  // 상품 이미지 삭제 (관리자)
  async deleteGiftFile({ id }: DeleteGiftFileArgs) {
    await this.prisma.giftFile
      .findFirstOrThrow({ where: { id, isDelete: false } })
      .catch(() => {
        throw new BadRequestException({
          message: '존재하지 않는 상품 이미지 입니다.',
        });
      });

    await this.prisma.giftFile.update({
      where: {
        id,
      },
      data: { isDelete: true },
    });

    return true;
  }

  // 상품 파일 업로드
  async uploadGiftFile(file: FileUpload) {
    const fileBody = file.createReadStream();

    const bucket = this.configService.get('GIFT_FILE_IMAGES_BUCKET');

    const fileResult = await this.fileService.uploadFile(
      fileBody,
      file.filename,
      bucket,
    );

    return fileResult.Key;
  }
}
