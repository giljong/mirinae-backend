import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Prisma, PrismaClient } from '@prisma/client';
import { FileUpload } from 'graphql-upload';
import { Role } from 'src/models';
import { FileService, PrismaService } from 'src/services';
import { IoredisService } from '../ioredis/ioredis.service';
import {
  CreateHealthInfoArgs,
  SeeHealthInfoDetailArgs,
  SeeHealthInfosByAdminArgs,
  SeeHealthInfosByUserArgs,
  UpdateHealthInfoArgs,
} from './dto/args';

@Injectable()
export class HealthInfoService {
  private readonly prisma: PrismaClient;
  constructor(
    private readonly prismaService: PrismaService,
    private readonly configService: ConfigService,
    private readonly fileService: FileService,
    private readonly ioredisService: IoredisService,
  ) {
    this.prisma = this.prismaService.getInstance();
  }

  // 건강정보 조회 (사용자)
  async seeHealthInfosByUser({ take, skip }: SeeHealthInfosByUserArgs) {
    const [healthInfos, totalCount] = await this.prisma.$transaction([
      this.prisma.healthInfo.findMany({
        take,
        skip,
        orderBy: [{ isFix: 'desc' }, { id: 'desc' }],
      }),
      this.prisma.healthInfo.count(),
    ]);

    return { healthInfos, totalCount };
  }

  // 건강정보 조회 (관리자)
  async seeHealthInfosByAdmin({
    take,
    skip,
    searchWord,
  }: SeeHealthInfosByAdminArgs) {
    const where: Prisma.HealthInfoWhereInput = {};

    if (searchWord) {
      where.OR = [
        { content: { contains: searchWord } },
        { title: { contains: searchWord } },
        { platformAdmin: { name: { contains: searchWord } } },
      ];
    }

    const [healthInfos, totalCount] = await this.prisma.$transaction([
      this.prisma.healthInfo.findMany({
        where,
        take,
        skip,
        include: { platformAdmin: true },
        orderBy: [{ isFix: 'desc' }, { id: 'desc' }],
      }),
      this.prisma.healthInfo.count(),
    ]);

    return { healthInfos, totalCount };
  }

  // 건강정보 상세 조회
  async seeHealthInfoDetail({ id }: SeeHealthInfoDetailArgs, role: Role) {
    const healthInfo = await this.prisma.healthInfo.findUnique({
      where: { id },
    });

    if (!healthInfo) {
      throw new NotFoundException({
        message: '존재하지 않는 건강정보 입니다.',
      });
    }

    if (role !== Role.PLATFORM_ADMIN) {
      await this.prisma.healthInfo.update({
        data: {
          viewCount: { increment: 1 },
        },
        where: {
          id,
        },
      });
    }

    return { ...healthInfo, viewCount: healthInfo.viewCount + 1 };
  }

  // 건강정보 등록 (관리자)
  async createHealthInfo(
    { title, content, isFix }: CreateHealthInfoArgs,
    thumbnailImage: FileUpload,
    platformAdminId: string,
  ) {
    const thumbnail = await this.uploadHealthInfoImage(thumbnailImage);

    await this.prisma.healthInfo.create({
      data: { title, content, isFix, thumbnail, platformAdminId },
    });

    // const stream = this.ioredisService.stream(
    //   undefined,
    //   undefined,
    //   'HealthInfoResolver-seeHealthInfosByUser*',
    // );
    // stream.on('data', (keys) => {
    //   if (keys.length) {
    //     const pipeline = this.ioredisService.pipeline();
    //     keys.forEach((key) => {
    //       pipeline.del(key);
    //     });
    //     pipeline.exec();
    //   }
    // });
    return true;
  }

  // 건강정보 수정 (관리자)
  async updateHealthInfo(
    { id, title, content, isFix }: UpdateHealthInfoArgs,
    thumbnailImage: FileUpload,
    platformAdminId: string,
  ) {
    const count = await this.prisma.healthInfo.count({
      where: {
        id,
      },
    });

    if (count < 1) {
      throw new BadRequestException({
        message: '존재하지 않는 공지사항 입니다.',
      });
    }

    const data: Prisma.HealthInfoUpdateInput = {
      platformAdmin: { connect: { id: platformAdminId } },
    };

    if (title) {
      data.title = title;
    }

    if (content) {
      data.content = content;
    }

    if (isFix !== null) {
      data.isFix = isFix;
    }

    if (thumbnailImage) {
      const thumbnail = await this.uploadHealthInfoImage(thumbnailImage);

      data.thumbnail = thumbnail;
    }

    await this.prisma.healthInfo.update({
      where: {
        id,
      },
      data,
    });

    // const keysToClear = [
    //   'HealthInfoResolver-seeHealthInfosByUser*',
    //   `HealthInfoResolver-seeHealthInfoDetail-{"id":${id}}`,
    // ];
    // const pipeline = this.ioredisService.pipeline();
    // keysToClear.forEach((keyPattern) => {
    //   const stream = this.ioredisService.stream(
    //     undefined,
    //     undefined,
    //     keyPattern,
    //   );
    //   stream.on('data', (keys) => {
    //     if (keys.length) {
    //       keys.forEach((key) => {
    //         pipeline.del(key);
    //       });
    //       pipeline.exec();
    //     }
    //   });
    // });

    return true;
  }

  // 건강정보 이미지 업로드 (관리자)
  async uploadHealthInfoImage(file: FileUpload) {
    const fileBody = file.createReadStream();

    const bucket = this.configService.get('HEALTH_INFO_IMAGES_BUCKET');

    const fileResult = await this.fileService.uploadFile(
      fileBody,
      file.filename,
      bucket,
    );

    return fileResult.Key;
  }
}
