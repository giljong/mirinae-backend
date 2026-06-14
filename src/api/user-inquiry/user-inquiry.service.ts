import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma, PrismaClient } from '@prisma/client';
import { PrismaService } from 'src/services';
import {
  CreateInquiryByUserArgs,
  DeleteUserInquiryArgs,
  ReplyInquiryByAdminArgs,
  SeeAllInquiriesByAdminArgs,
  SeeMyInquiriesArgs,
  SeeMyInquiryDetailArgs,
  SeeUserInquiriesByAdminArgs,
  UpdateUserInquiryArgs,
} from './dto/args';

@Injectable()
export class UserInquiryService {
  private readonly prisma: PrismaClient;
  constructor(private readonly prismaService: PrismaService) {
    this.prisma = this.prismaService.getInstance();
  }
  // 문의 미답변 개수 조회 (관리자)
  async seeCountNotReplyInquiry() {
    const count = await this.prisma.userInquiry.count({
      where: {
        reply: null,
        platformAdminId: null,
        user: { isDelete: false },
      },
    });

    return count;
  }

  // 문의 생성 (회원)
  async createInquiryByUser(
    { userInquiryCategoryId, content }: CreateInquiryByUserArgs,
    userId: string,
  ) {
    const count = await this.prisma.userInquiryCategory.count({
      where: {
        id: userInquiryCategoryId,
        isDelete: false,
      },
    });

    if (count < 1) {
      throw new BadRequestException({
        message: '존재하지 않는 문의 유형입니다.',
      });
    }

    const data: Prisma.UserInquiryCreateInput = {
      userInquiryCategory: {
        connect: {
          id: userInquiryCategoryId,
        },
      },
      content,
      user: {
        connect: {
          id: userId,
        },
      },
    };

    await this.prisma.userInquiry.create({
      data,
    });

    return true;
  }

  // 문의 답변 (관리자)
  async replyInquiryByAdmin(
    { id, reply }: ReplyInquiryByAdminArgs,
    platformAdminId: string,
  ) {
    const userInquiry = await this.prisma.userInquiry.findFirst({
      where: {
        id,
        reply: null,
      },
    });
    if (!userInquiry) {
      throw new BadRequestException({
        message: '존재하지 않는 문의 글이거나 이미 답변한 문의입니다.',
      });
    }

    await this.prisma.userInquiry.update({
      where: {
        id,
      },
      data: {
        repliedAt: new Date(),
        reply,
        platformAdminId,
      },
    });

    return true;
  }

  // 내 문의 목록 조회 (회원)
  async seeMyInquiries({ take, skip }: SeeMyInquiriesArgs, userId: string) {
    const where: Prisma.UserInquiryWhereInput = {
      userId,
    };

    const [userInquiries, totalCount] = await this.prisma.$transaction([
      this.prisma.userInquiry.findMany({
        where,
        take,
        skip,
        include: { userInquiryCategory: true },
        orderBy: { id: 'desc' },
      }),
      this.prisma.userInquiry.count({ where }),
    ]);

    return { userInquiries, totalCount };
  }

  // 전체 문의 목록 조회 (관리자)
  async seeAllInquiriesByAdmin({
    searchWord,
    take,
    skip,
  }: SeeAllInquiriesByAdminArgs) {
    const where: Prisma.UserInquiryWhereInput = {
      user: {
        isDelete: false,
      },
    };

    if (searchWord) {
      where.OR = [
        {
          userInquiryCategory: {
            name: { contains: searchWord },
          },
        },
        {
          user: {
            personalInfo: { name: { contains: searchWord } },
          },
        },
        {
          content: {
            contains: searchWord,
          },
        },
        {
          reply: {
            contains: searchWord,
          },
        },
      ];
    }

    const [userInquiries, totalCount] = await this.prisma.$transaction([
      this.prisma.userInquiry.findMany({
        where,
        take,
        skip,
        include: {
          userInquiryCategory: true,
          user: { include: { personalInfo: true } },
        },
        orderBy: { id: 'desc' },
      }),
      this.prisma.userInquiry.count({ where }),
    ]);

    return { userInquiries, totalCount };
  }

  // 회원 문의 목록 조회 (관리자)
  async seeUserInquiriesByAdmin({
    searchWord,
    email,
    take,
    skip,
  }: SeeUserInquiriesByAdminArgs) {
    const count = await this.prisma.user.count({
      where: { email, isDelete: false },
    });

    if (count < 1) {
      throw new BadRequestException({ message: '존재하지 않는 회원입니다.' });
    }

    const where: Prisma.UserInquiryWhereInput = {
      user: {
        email,
      },
    };

    if (searchWord) {
      where.OR = [
        { id: { equals: +searchWord } },
        {
          userInquiryCategory: {
            name: { contains: searchWord },
          },
        },
        {
          user: {
            personalInfo: { name: { contains: searchWord } },
          },
        },
        {
          content: {
            contains: searchWord,
          },
        },
        {
          reply: {
            contains: searchWord,
          },
        },
      ];
    }

    const [userInquiries, totalCount] = await this.prisma.$transaction([
      this.prisma.userInquiry.findMany({
        where,
        take,
        skip,
        include: {
          userInquiryCategory: true,
          user: { include: { personalInfo: true } },
        },
        orderBy: { id: 'desc' },
      }),
      this.prisma.userInquiry.count({ where }),
    ]);

    return { userInquiries, totalCount };
  }

  // 내 1:1 문의 상세 조회
  async seeMyInquiryDetail({ id }: SeeMyInquiryDetailArgs, userId: string) {
    const userInquiry = await this.prisma.userInquiry.findUnique({
      where: { id },
      include: { userInquiryCategory: true },
    });

    if (!userInquiry) {
      throw new NotFoundException({
        message: '존재하지 않는 1:1 문의 입니다.',
      });
    }

    if (userInquiry.userId !== userId) {
      throw new BadRequestException({
        message: '본인의 1:1 문의만 조회할 수 있습니다.',
      });
    }

    return userInquiry;
  }

  // 문의 수정 (회원)
  async updateUserInquiry(
    { id, userInquiryCategoryId, content }: UpdateUserInquiryArgs,
    userId: string,
  ) {
    const [userInquiry, userInquiryCategoryCount] =
      await this.prisma.$transaction([
        this.prisma.userInquiry.findUnique({
          where: { id },
        }),
        this.prisma.userInquiryCategory.count({
          where: { id: userInquiryCategoryId },
        }),
      ]);

    if (!userInquiry) {
      throw new NotFoundException({
        message: '존재하지 않는 1:1 문의 입니다.',
      });
    }

    if (userInquiryCategoryCount < 1) {
      throw new NotFoundException({
        message: '존재하지 않는 1:1 문의 카테고리 입니다.',
      });
    }

    if (userInquiry.userId !== userId) {
      throw new BadRequestException({
        message: '본인이 요청한 문의가 아닙니다.',
      });
    }

    if (userInquiry.reply) {
      throw new BadRequestException({
        message: '답변이 완료된 문의는 수정할 수 없습니다.',
      });
    }

    await this.prisma.userInquiry.update({
      where: { id },
      data: { userInquiryCategoryId, content },
    });

    return true;
  }

  // 문의 수정 (회원)
  async deleteUserInquiry({ id }: DeleteUserInquiryArgs, userId: string) {
    const userInquiry = await this.prisma.userInquiry.findUnique({
      where: { id },
    });

    if (!userInquiry) {
      throw new NotFoundException({
        message: '존재하지 않는 1:1 문의 입니다.',
      });
    }

    if (userInquiry.userId !== userId) {
      throw new BadRequestException({
        message: '본인이 요청한 문의가 아닙니다.',
      });
    }

    if (userInquiry.reply) {
      throw new BadRequestException({
        message: '답변이 완료된 문의는 삭제할 수 없습니다.',
      });
    }

    await this.prisma.userInquiry.delete({ where: { id } });

    return true;
  }
}
