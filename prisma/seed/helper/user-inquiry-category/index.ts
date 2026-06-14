import { PrismaClient } from '.prisma/client';
import { CliProgress } from '../cli-progress';
import { Prisma } from '@prisma/client';

export interface IUserInquiryCategory {
  createUserInquiryCategory: () => void;
}

const fakerUserInquiryCategory =
  (): Prisma.UserInquiryCategoryCreateManyInput[] => [
    {
      name: '검진 예약',
    },
    {
      name: '검진 결과',
    },
    {
      name: '내 정보',
    },
    {
      name: '기타',
    },
  ];

export class UserInquiryCategory implements IUserInquiryCategory {
  prisma: PrismaClient;

  constructor() {
    this.prisma = new PrismaClient();
  }

  public async createUserInquiryCategory() {
    const cliProgress = new CliProgress();

    try {
      cliProgress.create();
      cliProgress.start(1);

      await this.prisma.$connect();

      const userInquiryCategoryCount =
        await this.prisma.userInquiryCategory.count();

      if (userInquiryCategoryCount < 1) {
        await this.prisma.userInquiryCategory.createMany({
          data: fakerUserInquiryCategory(),
        });
      } else {
        console.log('문의 종류 이미 존재함.');
      }

      cliProgress.increment({ text: 'createUserInquiryCategory' });
      cliProgress.stop();
    } catch (e) {
      throw Error(e);
    }
  }
}
