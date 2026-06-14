import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Prisma, PrismaClient } from '@prisma/client';
import { FileUpload } from 'graphql-upload';
import { FileService, PrismaService } from 'src/services';
import { isEmpty } from 'src/utils';
import {
  CreateReviewByUserArgs,
  SeeReviewDetailArgs,
  SeeReviewsByAdminArgs,
  SeeReviewsArgs,
  UpdateReviewByUserArgs,
} from './dto/args';

@Injectable()
export class ReviewService {
  private readonly prisma: PrismaClient;
  constructor(
    private readonly prismaService: PrismaService,
    private readonly configService: ConfigService,
    private readonly fileService: FileService,
  ) {
    this.prisma = this.prismaService.getInstance();
  }

  // 이용 후기 목록 조회 (회원)
  async seeReviews({ take, skip }: SeeReviewsArgs, userId: string) {
    const where: Prisma.ReviewWhereInput = { isDelete: false };

    if (userId) {
      where.userId = userId;
    }

    const [bases, totalCount] = await this.prisma.$transaction([
      this.prisma.review.findMany({
        where,
        take,
        skip,
        include: {
          user: { include: { personalInfo: { select: { name: true } } } },
          hospital: { include: { hospitalImages: true } },
          images: true,
        },
        orderBy: { id: 'desc' },
      }),
      this.prisma.review.count({ where }),
    ]);

    const reviews = bases.map((item) => {
      const name = item.user.personalInfo.name;

      const writer =
        name.length < 3 ? name[0] + '*' : name[0] + '*' + name[name.length - 1];

      return { ...item, writer, hospitalImages: item.hospital.hospitalImages };
    });

    return { reviews, totalCount };
  }

  // 이용 후기 상세 조회(회원)
  async seeReviewDetail({ id }: SeeReviewDetailArgs) {
    const review = await this.prisma.review.findUnique({
      where: { id },
      include: {
        user: { select: { personalInfo: { select: { name: true } } } },
        hospital: true,
        images: true,
      },
    });

    const name = review.user.personalInfo.name;

    const writer =
      name.length < 3 ? name[0] + '*' : name[0] + '*' + name[name.length - 1];

    return { ...review, writer };
  }

  // 이용 후기 목록 조회 (관리자)
  async seeReviewsByAdmin({ take, skip, searchWord }: SeeReviewsByAdminArgs) {
    const where: Prisma.ReviewWhereInput = { isDelete: false };

    if (searchWord) {
      where.OR = [
        { content: { contains: searchWord } },
        { user: { personalInfo: { name: { contains: searchWord } } } },
      ];
    }

    const [reviews, totalCount] = await this.prisma.$transaction([
      this.prisma.review.findMany({
        where,
        take,
        skip,
        include: {
          user: { include: { personalInfo: true } },
          images: true,
          hospital: true,
        },

        orderBy: { id: 'desc' },
      }),
      this.prisma.review.count({ where }),
    ]);

    return { reviews, totalCount };
  }

  // 이용 후기 생성 (회원)
  async createReviewByUser(
    { content, images, checkupDate, code }: CreateReviewByUserArgs,
    userId: string,
  ) {
    const hospital = await this.prisma.hospital.findUnique({
      where: {
        code,
      },
    });

    if (!hospital) {
      throw new BadRequestException({
        message: '존재하지 않는 병원입니다.',
      });
    }

    let data: Prisma.ReviewImageCreateNestedManyWithoutReviewInput = {};

    if (images && images.length > 0) {
      data = {
        createMany: {
          data: images.map((name) => {
            return {
              name,
            };
          }),
        },
      };
    }
    await this.prisma.review.create({
      data: {
        userId,
        content,
        images: data,
        checkupDate,
        hospitalId: hospital.id,
      },
    });

    return true;
  }

  // 이용 후기 수정
  async updateReviewByUser(
    { id, content, images, checkupDate, code }: UpdateReviewByUserArgs,
    userId: string,
  ) {
    const review = await this.prisma.review.findUnique({
      where: { id },
      include: { images: true },
    });

    if (!review) {
      throw new NotFoundException({ message: '존재하지 않는 후기 입니다.' });
    }

    if (review.userId !== userId) {
      throw new BadRequestException({
        message: '본인이 작성한 이용 후기가 아닙니다.',
      });
    }

    if (review.isDelete) {
      throw new BadRequestException({ message: '이미 삭제된 후기 입니다.' });
    }

    const transactionArr = [];

    if (images) {
      if (review.images.length > 0) {
        transactionArr.push(
          ...review.images.map((v) => {
            return this.prisma.reviewImage.delete({
              where: { id: v.id },
            });
          }),
        );
      }
      transactionArr.push(
        ...images.map((v) => {
          return this.prisma.reviewImage.createMany({
            data: {
              name: v,
              reviewId: id,
            },
          });
        }),
      );
    }

    const data: Prisma.ReviewUpdateInput = {};

    if (!isEmpty(content)) {
      data.content = content;
    }

    if (!isEmpty(checkupDate)) {
      data.checkupDate = checkupDate;
    }

    if (!isEmpty(code)) {
      data.hospital = { connect: { code } };
    }

    transactionArr.push(
      this.prisma.review.update({
        where: { id },
        data,
      }),
    );

    await this.prisma.$transaction([...transactionArr]);

    return true;
  }

  // 이용 후기 삭제
  async deleteReview({ id }, userId: string) {
    const review = await this.prisma.review.findUnique({
      where: { id },
      include: { images: true },
    });

    if (!review) {
      throw new NotFoundException({ message: '존재하지 않는 후기 입니다.' });
    }

    if (review.isDelete) {
      throw new BadRequestException({ message: '이미 삭제된 후기 입니다.' });
    }

    if (userId && review.userId !== userId) {
      throw new BadRequestException({
        message: '본인이 작성한 이용 후기가 아닙니다.',
      });
    }

    await this.prisma.review.update({
      where: { id },
      data: { isDelete: true },
    });

    const bucket = this.configService.get('REVIEW_IMAGES_BUCKET');
    const deleteImages = review.images.map((v) => v.name);

    await this.fileService.deleteFiles(bucket, deleteImages);

    return true;
  }
  async uploadReviewImage(file: FileUpload) {
    const fileBody = file.createReadStream();

    const bucket = this.configService.get('REVIEW_IMAGES_BUCKET');

    const fileResult = await this.fileService.uploadFile(
      fileBody,
      file.filename,
      bucket,
    );

    return fileResult.Key;
  }
}
