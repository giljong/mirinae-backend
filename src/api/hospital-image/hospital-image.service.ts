import { Injectable, NotFoundException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Gender, PrismaClient } from '@prisma/client';
import { FileUpload } from 'graphql-upload';
import { HospitalImageKind } from 'src/models';
import { FileService, PrismaService } from 'src/services';
import { isEmpty } from 'src/utils';
import { IoredisService } from '../ioredis/ioredis.service';
import { UpdateHospitalImagesArgs } from './dto/args';

@Injectable()
export class HospitalImageService {
  private readonly prisma: PrismaClient;
  constructor(
    private readonly prismaService: PrismaService,
    private readonly configService: ConfigService,
    private readonly fileService: FileService,
    private readonly ioredisService: IoredisService,
  ) {
    this.prisma = this.prismaService.getInstance();
  }

  // 병원 이미지 수정
  async updateHospitalImages({
    code,
    thumbnail,
    banners,
  }: UpdateHospitalImagesArgs) {
    const hospital = await this.prisma.hospital.findUnique({
      where: { code },
      include: { hospitalImages: true },
    });

    if (!hospital) {
      throw new NotFoundException({ message: '존재하지 않는 병원 입니다.' });
    }

    const tranactionArr = [];
    const promiseArr = [];

    if (!isEmpty(thumbnail)) {
      const packages = await this.prisma.$queryRaw<
        {
          id: number;
          gender: Gender | null;
          price: string;
        }[]
      >`SELECT id, gender, price FROM package WHERE hospitalId = ${hospital.id} ORDER BY ABS(price)`;

      const thumbnailImage = hospital.hospitalImages.find(
        (item) => item.kind === HospitalImageKind.THUMBNAIL,
      );
      if (packages && packages.length > 0) {
        promiseArr.push(
          ...packages.map((v) => {
            return this.ioredisService.hset(`PACKAGE=${v.id}`, {
              thumbnail,
            });
          }),
        );
      }

      if (thumbnailImage) {
        // 기존 thumbnailImage 제거
        tranactionArr.push(
          this.prisma.hospitalImage.delete({
            where: { id: thumbnailImage.id },
            // data: { name: thumbnail },
          }),
        );
      }
      if (thumbnail.length) {
        tranactionArr.push(
          this.prisma.hospitalImage.create({
            data: {
              hospital: { connect: { code } },
              kind: HospitalImageKind.THUMBNAIL,
              name: thumbnail,
            },
          }),
        );
      }
    }

    if (banners) {
      if (banners.length > 10) {
        throw new NotFoundException({
          message: '배너 이미지는 최대 10장 입니다.',
        });
      }

      const bannerImages = hospital.hospitalImages.filter(
        (item) => item.kind === HospitalImageKind.BANNER,
      );

      if (bannerImages.length > 0) {
        // 기존 hospitalImage 제거
        tranactionArr.push(
          ...bannerImages.map((item) => {
            return this.prisma.hospitalImage.delete({ where: { id: item.id } });
          }),
        );
      }

      tranactionArr.push(
        this.prisma.hospitalImage.createMany({
          data: banners.map((name) => {
            return {
              hospitalId: hospital.id,
              kind: HospitalImageKind.BANNER,
              name,
            };
          }),
        }),
      );
    }

    await this.prisma.$transaction([...tranactionArr]);
    await Promise.all(promiseArr);
    return true;
  }

  // 병원 이미지 업로드 (관리자)
  async uploadHospitalImage(file: FileUpload) {
    const fileBody = file.createReadStream();

    const bucket = this.configService.get('HOSPITAL_IMAGES_BUCKET');

    const fileResult = await this.fileService.uploadFile(
      fileBody,
      file.filename,
      bucket,
    );

    return fileResult.Key;
  }
}
