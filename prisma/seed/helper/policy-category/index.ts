import { PrismaClient } from '.prisma/client';
import { CliProgress } from '../cli-progress';
import { Prisma } from '@prisma/client';

export interface IPolicyCategory {
  createPolicyCategory: () => void;
}

const fakerPolicyCategory = (): Prisma.PolicyCategoryCreateInput[] => [
  {
    name: '서비스 이용약관',
  },
  {
    name: '이용약관(필수)',
  },
  {
    name: '개인정보 처리방침',
  },
  {
    name: '개인정보수집이용(필수)',
  },
  {
    name: '마케팅 알림 수신 동의(선택)',
  },
];

export class PolicyCategory implements IPolicyCategory {
  prisma: PrismaClient;

  constructor() {
    this.prisma = new PrismaClient();
  }

  public async createPolicyCategory() {
    const cliProgress = new CliProgress();

    try {
      cliProgress.create();
      cliProgress.start(1);

      await this.prisma.$connect();

      const policyCategoryCount = await this.prisma.policyCategory.count();

      if (policyCategoryCount < 1) {
        await this.prisma.policyCategory.createMany({
          data: fakerPolicyCategory(),
        });
      } else {
        console.log('약관 종류 이미 존재함.');
      }

      cliProgress.increment({ text: 'createPolicyCategory' });
      cliProgress.stop();
    } catch (e) {
      throw Error(e);
    }
  }
}
