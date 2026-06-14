import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Prisma, PrismaClient } from '@prisma/client';
import { FileUpload } from 'graphql-upload';
import { Promotion, Role } from 'src/models';
import { FileService, PrismaService } from 'src/services';
import { IoredisService } from '../ioredis/ioredis.service';
import {
  CreatePromotionArgs,
  SeePromotionDetailArgs,
  SeePromotionsByAdminArgs,
  SeePromotionsByUserArgs,
  UpdatePromotionArgs,
} from './dto/args';
import { isEmpty } from 'src/utils';

@Injectable()
export class PromotionService {
  private readonly prisma: PrismaClient;
  constructor(
    private readonly prismaService: PrismaService,
    private readonly configService: ConfigService,
    private readonly fileService: FileService,
    private readonly ioredisService: IoredisService,
  ) {
    this.prisma = this.prismaService.getInstance();
  }

  // 프로모션 조회 (사용자)
  async seePromotionsByUser({
    take,
    skip,
    isRunning,
  }: SeePromotionsByUserArgs) {
    const now = new Date();

    const where: Prisma.PromotionWhereInput = {
      startedAt: { lte: now },
    };

    if (isRunning) {
      where.startedAt = { lte: now };
      where.endedAt = { gt: now };
    }

    const rawOrderBy = Prisma.sql`order by (case when startedAt <= ${now} and endedAt > ${now} and isFix=1 then 0 when startedAt <= ${now} and endedAt > ${now} and isFix=0 then 1 else 2 end), (case when endedAt < ${now} then endedAt end) desc, createdAt desc`;
    const rawWhere = isRunning
      ? Prisma.sql`and startedAt <= ${now} and endedAt > ${now}`
      : Prisma.empty;

    const [promotions, totalCount] = await this.prisma.$transaction([
      this.prisma.$queryRaw<
        Promotion[]
      >`select * from promotion where startedAt <= ${now} ${rawWhere} ${rawOrderBy} limit ${take} offset ${skip}`,
      this.prisma.promotion.count({ where }),
    ]);

    return { promotions, totalCount };
  }

  // 프로모션 조회 (관리자)
  async seePromotionsByAdmin({
    take,
    skip,
    searchWord,
    isRunning,
  }: SeePromotionsByAdminArgs) {
    const where: Prisma.PromotionWhereInput = {};

    if (searchWord) {
      where.OR = [
        { content: { contains: searchWord } },
        { title: { contains: searchWord } },
        { platformAdmin: { name: { contains: searchWord } } },
      ];
    }

    if (isRunning) {
      const now = new Date();

      where.startedAt = { lte: now };
      where.endedAt = { gt: now };
    }

    const [promotions, totalCount] = await this.prisma.$transaction([
      this.prisma.promotion.findMany({
        where,
        take,
        skip,
        include: { platformAdmin: true },
        orderBy: [{ id: 'desc' }],
      }),
      this.prisma.promotion.count({ where }),
    ]);

    return { promotions, totalCount };
  }

  // 프로모션 상세 조회
  async seePromotionDetail({ id }: SeePromotionDetailArgs, role: Role) {
    const promotion = await this.prisma.promotion.findUnique({
      where: { id },
    });

    if (!promotion) {
      throw new NotFoundException({
        message: '존재하지 않는 프로모션 입니다.',
      });
    }
    if (role !== Role.PLATFORM_ADMIN) {
      await this.prisma.promotion.update({
        data: {
          viewCount: { increment: 1 },
        },
        where: {
          id,
        },
      });
    }

    return { ...promotion, viewCount: promotion.viewCount + 1 };
  }

  // 프로모션 등록 (관리자)
  async createPromotion(
    { title, startedAt, content, endedAt, isFix }: CreatePromotionArgs,
    thumbnailImage: FileUpload,
    mobileImage: FileUpload,
    platformAdminId: string,
  ) {
    const thumbnail = await this.uploadPromotionImage(thumbnailImage);
    const bannerImage = await this.uploadPromotionImage(mobileImage);

    await this.prisma.promotion.create({
      data: {
        title,
        content,
        startedAt,
        thumbnail,
        endedAt,
        platformAdminId,
        isFix,
        bannerImage,
      },
    });
    return true;
  }

  // 프로모션 수정 (관리자)
  async updatePromotion(
    { id, title, content, endedAt, startedAt, isFix }: UpdatePromotionArgs,
    thumbnailImage: FileUpload,
    mobileImage: FileUpload,
    platformAdminId: string,
  ) {
    const count = await this.prisma.promotion.count({
      where: {
        id,
      },
    });

    if (count < 1) {
      throw new BadRequestException({
        message: '존재하지 않는 프로모션 입니다.',
      });
    }

    const data: Prisma.PromotionUpdateInput = {
      platformAdmin: { connect: { id: platformAdminId } },
    };

    if (title) {
      data.title = title;
    }

    if (endedAt) {
      data.endedAt = endedAt;
    }

    if (startedAt) {
      data.startedAt = startedAt;
    }

    if (!isEmpty(isFix)) {
      data.isFix = isFix;
    }

    if (content) {
      data.content = content;
    }

    if (thumbnailImage) {
      const thumbnail = await this.uploadPromotionImage(thumbnailImage);

      data.thumbnail = thumbnail;
    }

    if (mobileImage) {
      const mobileImg = await this.uploadPromotionImage(mobileImage);

      data.bannerImage = mobileImg;
    }

    await this.prisma.promotion.update({
      where: {
        id,
      },
      data,
    });

    return true;
  }

  async uploadPromotionImage(file: FileUpload) {
    const fileBody = file.createReadStream();

    //TODO
    const bucket = this.configService.get('PROMOTION_IMAGES_BUCKET');

    const fileResult = await this.fileService.uploadFile(
      fileBody,
      file.filename,
      bucket,
    );

    return fileResult.Key;
  }
}
