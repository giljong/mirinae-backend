import { PrismaClient } from '.prisma/client';
import { CliProgress } from '../cli-progress';
import { Prisma } from '@prisma/client';

export interface IWithdrawalCategory {
  createWithdrawalCategory: () => void;
}

const fakerWithdrawalCategory = (): Prisma.WithdrawalCategoryCreateInput[] => [
  {
    reason: '회원 탈퇴 후 재가입을 위해서',
  },
  {
    reason: '상품 구매 빈도가 낮아 이용할 필요가 없어서',
  },
  {
    reason: '서비스 및 고객지원이 만족스럽지 못해서',
  },
  {
    reason: '사용 PC 환경과 맞지 않아서',
  },
  {
    reason: '별다른 이유 없이 탈퇴',
  },
];

export class WithdrawalCategory implements IWithdrawalCategory {
  prisma: PrismaClient;

  constructor() {
    this.prisma = new PrismaClient();
  }

  public async createWithdrawalCategory() {
    const cliProgress = new CliProgress();

    try {
      cliProgress.create();
      cliProgress.start(1);

      await this.prisma.$connect();

      const withdrawalCategoryCount =
        await this.prisma.withdrawalCategory.count();

      if (withdrawalCategoryCount < 1) {
        await this.prisma.withdrawalCategory.createMany({
          data: fakerWithdrawalCategory(),
        });
      } else {
        console.log('탈퇴 사유 이미 존재함.');
      }

      cliProgress.increment({ text: 'createWithdrawalCategory' });
      cliProgress.stop();
    } catch (e) {
      throw Error(e);
    }
  }
}
