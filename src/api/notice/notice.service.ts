import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Prisma, PrismaClient } from '@prisma/client';
import { FileUpload } from 'graphql-upload';
import { FileService, PrismaService } from 'src/services';
import { IoredisService } from '../ioredis/ioredis.service';
import {
  CreateNoticeArgs,
  DeleteNoticeArgs,
  SeeNoticesArgs,
  SeeNoticesByAdminArgs,
  SeeNoticeDetailArgs,
  UpdateNoticeArgs,
} from './dto/args';

@Injectable()
export class NoticeService {
  private readonly prisma: PrismaClient;
  constructor(
    private readonly prismaService: PrismaService,
    private readonly configService: ConfigService,
    private readonly fileService: FileService,
    private readonly ioredisService: IoredisService,
  ) {
    this.prisma = this.prismaService.getInstance();
  }

  // 공지사항 목록 조회
  async seeNotices({ take, skip }: SeeNoticesArgs) {
    const [notices, totalCount] = await this.prisma.$transaction([
      this.prisma.notice.findMany({
        take,
        skip,
        orderBy: [{ isFix: 'desc' }, { id: 'desc' }],
      }),
      this.prisma.notice.count(),
    ]);

    return {
      notices,
      totalCount,
    };
  }

  // 공지사항 목록 조회 (관리자)
  async seeNoticesByAdmin({ take, skip, searchWord }: SeeNoticesByAdminArgs) {
    const [notices, totalCount] = await this.prisma.$transaction([
      this.prisma.notice.findMany({
        take,
        skip,
        orderBy: [{ isFix: 'desc' }, { id: 'desc' }],
        include: {
          platformAdmin: true,
        },
        where: {
          OR: [
            { title: { contains: searchWord } },
            { content: { contains: searchWord } },
            { platformAdmin: { name: { contains: searchWord } } },
          ],
        },
      }),
      this.prisma.notice.count(),
    ]);

    return { notices, totalCount };
  }

  // 공지사항 상세 조회
  async seeNoticeDetail({ id }: SeeNoticeDetailArgs) {
    const notice = await this.prisma.notice.findUnique({ where: { id } });

    if (!notice) {
      throw new NotFoundException({
        message: '존재하지 않는 공지사항 입니다.',
      });
    }

    return notice;
  }

  // 공지사항 생성 (관리자)
  async createNotice(
    { title, content, isFix }: CreateNoticeArgs,
    platformAdminId: string,
  ) {
    await this.prisma.notice.create({
      data: {
        title,
        content,
        isFix,
        platformAdminId,
      },
    });

    return true;
  }

  // 공지사항 수정 (관리자)
  async updateNotice(
    { id, title, content, isFix }: UpdateNoticeArgs,
    platformAdminId: string,
  ) {
    const count = await this.prisma.notice.count({
      where: {
        id,
      },
    });

    if (count < 1) {
      throw new BadRequestException({
        message: '존재하지 않는 공지사항 입니다.',
      });
    }

    const data: Prisma.NoticeUpdateInput = {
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

    await this.prisma.notice.update({
      where: {
        id,
      },
      data,
    });

    return true;
  }

  // 공지사항 삭제 (관리자)
  async deleteNotice({ id }: DeleteNoticeArgs) {
    const count = await this.prisma.notice.count({
      where: {
        id,
      },
    });

    if (count < 1) {
      throw new BadRequestException({
        message: '존재하지 않는 공지사항입니다.',
      });
    }

    await this.prisma.notice.delete({
      where: {
        id,
      },
    });

    return true;
  }

  // 공지사항 이미지 업로드 (관리자)
  async uploadNoticeImage(file: FileUpload) {
    const fileBody = file.createReadStream();

    const bucket = this.configService.get('NOTICE_IMAGES_BUCKET');

    const fileResult = await this.fileService.uploadFile(
      fileBody,
      file.filename,
      bucket,
    );

    return fileResult.Key;
  }
}
