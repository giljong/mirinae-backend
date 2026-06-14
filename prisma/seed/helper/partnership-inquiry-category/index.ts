import { PrismaClient } from '.prisma/client';
import { CliProgress } from '../cli-progress';
import { Prisma } from '@prisma/client';

export interface IPartnershipInquiryCategory {
  createPartnershipInquiryCategory: () => void;
}

const fakerPartnershipInquiryCategory =
  (): Prisma.PartnershipInquiryCategoryCreateInput[] => [
    {
      name: '기업 제휴 문의',
    },
    {
      name: '멤버십 문의',
    },
    {
      name: '병원 입점 문의',
    },
    {
      name: '기타',
    },
    { name: '기업 출장 검진 문의' },
  ];

export class PartnershipInquiryCategory implements IPartnershipInquiryCategory {
  prisma: PrismaClient;

  constructor() {
    this.prisma = new PrismaClient();
  }

  public async createPartnershipInquiryCategory() {
    const cliProgress = new CliProgress();

    try {
      cliProgress.create();
      cliProgress.start(1);

      await this.prisma.$connect();

      const partnershipInquiryCategoryCount =
        await this.prisma.partnershipInquiryCategory.count();

      if (
        partnershipInquiryCategoryCount <
        fakerPartnershipInquiryCategory().length
      ) {
        await this.prisma.partnershipInquiryCategory.createMany({
          data: fakerPartnershipInquiryCategory(),
          skipDuplicates: true,
        });
      } else {
        console.log('제휴문의 종류 이미 존재함.');
      }

      cliProgress.increment({ text: 'createPartnershipInquiryCategory' });
      cliProgress.stop();
    } catch (e) {
      throw Error(e);
    }
  }
}
