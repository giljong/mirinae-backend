import { BadRequestException, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Prisma, PrismaClient } from '@prisma/client';
import { FileUpload } from 'graphql-upload';
import { FileService, PrismaService } from 'src/services';
import {
  CreateBannerArgs,
  DeleteBannerArgs,
  SeeBannersByAdminArgs,
  SeeBannersByUserArgs,
} from './dto/args';

@Injectable()
export class BannerService {
  private readonly prisma: PrismaClient;
  constructor(
    private readonly prismaService: PrismaService,
    private readonly configService: ConfigService,
    private readonly fileService: FileService,
  ) {
    this.prisma = this.prismaService.getInstance();
  }

  // 배너 목록 조회 (관리자)
  async seeBannersByAdmin({ positions }: SeeBannersByAdminArgs) {
    return await this.prisma.banner.findMany({
      where: { position: { in: positions } },
    });
  }

  // 배너 목록 조회 (사용자)
  async seeBannersByUser({ position }: SeeBannersByUserArgs) {
    const now = new Date();

    return await this.prisma.banner.findMany({
      where: {
        position: { in: position },
        startedAt: { lte: now },
        endedAt: { gt: now },
      },
    });
  }

  // 배너 생성 (관리자)
  async createBanner(
    { position, startedAt, endedAt, price, url }: CreateBannerArgs,
    imageFile: FileUpload,
    mobileImageFile: FileUpload,
  ) {
    const image = await this.uploadBannerImage(imageFile);

    const data: Prisma.BannerCreateInput = {
      position,
      startedAt,
      endedAt,
      price,
      image,
    };

    if (url) {
      data.url = url;
    }

    if (mobileImageFile) {
      const mobileImage = await this.uploadBannerImage(mobileImageFile);
      data.mobileImage = mobileImage;
    }

    await this.prisma.banner.create({
      data,
    });
    return true;
  }

  // 배너 수정 (관리자)
  async updateBanner(
    { id, startedAt, endedAt, price, url },
    imageFile: FileUpload,
    mobileImageFile: FileUpload,
  ) {
    const count = await this.prisma.banner.count({ where: { id } });

    if (count < 1) {
      throw new BadRequestException({ message: '존재하지 않는 배너 입니다.' });
    }

    const data: Prisma.BannerUpdateInput = { url };

    if (startedAt) {
      data.startedAt = startedAt;
    }

    if (endedAt) {
      data.endedAt = endedAt;
    }

    if (price) {
      data.price = price;
    }

    if (imageFile) {
      const url = await this.uploadBannerImage(imageFile);

      data.image = url;
    }

    if (mobileImageFile) {
      const url = await this.uploadBannerImage(mobileImageFile);

      data.mobileImage = url;
    }

    await this.prisma.banner.update({ where: { id }, data });
    return true;
  }

  // 공지사항 삭제 (관리자)
  async deleteBanner({ id }: DeleteBannerArgs) {
    const banner = await this.prisma.banner.findUnique({
      where: {
        id,
      },
    });

    if (!banner) {
      throw new BadRequestException({
        message: '존재하지 않는 배너 입니다.',
      });
    }

    await this.prisma.banner.delete({
      where: {
        id,
      },
    });

    const bucket = this.configService.get('BANNER_IMAGES_BUCKET');

    await this.fileService.deleteFiles(bucket, [banner.image]);
    return true;
  }

  // 배너 이미지 업로드 (관리자)
  private async uploadBannerImage(file: FileUpload) {
    const fileBody = file.createReadStream();

    const bucket = this.configService.get('BANNER_IMAGES_BUCKET');

    const fileResult = await this.fileService.uploadFile(
      fileBody,
      file.filename,
      bucket,
    );

    return fileResult.Key;
  }
}
