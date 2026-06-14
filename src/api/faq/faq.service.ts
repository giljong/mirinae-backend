import { BadRequestException, Injectable } from '@nestjs/common';
import { Prisma, PrismaClient } from '@prisma/client';
import { PrismaService } from 'src/services';
import {
  CreateFaqArgs,
  DeleteFaqArgs,
  SeeFaqsArgs,
  SeeFaqsByAdminArgs,
  UpdateFaqArgs,
} from './dto/args';

@Injectable()
export class FaqService {
  private readonly prisma: PrismaClient;

  constructor(private readonly prismaService: PrismaService) {
    this.prisma = this.prismaService.getInstance();
  }

  // FAQ 목록 조회
  async seeFaqs({ take, skip, searchWord }: SeeFaqsArgs) {
    const where: Prisma.FaqWhereInput = {};

    if (searchWord) {
      where.OR = [
        { question: { contains: searchWord } },
        { answer: { contains: searchWord } },
      ];
    }

    const [faqs, totalCount] = await this.prisma.$transaction([
      this.prisma.faq.findMany({
        where,
        take,
        skip,
        orderBy: { id: 'desc' },
      }),
      this.prisma.faq.count({ where }),
    ]);

    return {
      faqs,
      totalCount,
    };
  }

  // FAQ 목록 조회 (관리자)
  async seeFaqsByAdmin({ take, skip, searchWord }: SeeFaqsByAdminArgs) {
    const where: Prisma.FaqWhereInput = {};

    if (searchWord) {
      where.OR = [
        {
          question: { contains: searchWord },
        },
        {
          answer: { contains: searchWord },
        },
      ];
    }

    const [faqs, totalCount] = await this.prisma.$transaction([
      this.prisma.faq.findMany({
        where,
        take,
        skip,
        include: { platformAdmin: true },
        orderBy: { id: 'desc' },
      }),
      this.prisma.faq.count({ where }),
    ]);

    return { totalCount, faqs };
  }

  // FAQ 생성 (관리자)
  async createFaq(
    { question, answer }: CreateFaqArgs,
    platformAdminId: string,
  ) {
    await this.prisma.faq.create({
      data: {
        question,
        answer,
        platformAdminId,
      },
    });

    return true;
  }

  // FAQ 수정 (관리자)
  async updateFaq(
    { id, question, answer }: UpdateFaqArgs,
    platformAdminId: string,
  ) {
    const faqCount = await this.prisma.faq.count({
      where: {
        id,
      },
    });

    if (faqCount < 1) {
      throw new BadRequestException({ message: '존재하지 않는 FAQ 입니다.' });
    }

    const data: Prisma.FaqUpdateInput = {
      platformAdmin: { connect: { id: platformAdminId } },
    };

    if (question) {
      data.question = question;
    }

    if (answer) {
      data.answer = answer;
    }

    await this.prisma.faq.update({
      where: {
        id,
      },
      data,
    });

    return true;
  }

  // FAQ 삭제 (관리자)
  async deleteFaq({ id }: DeleteFaqArgs) {
    const count = await this.prisma.faq.count({ where: { id } });
    if (count < 1) {
      throw new BadRequestException({ message: '존재하지 않는 FAQ 입니다.' });
    }

    await this.prisma.faq.delete({
      where: {
        id,
      },
    });

    return true;
  }
}
