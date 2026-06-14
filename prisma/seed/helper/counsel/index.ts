import { PrismaClient } from '.prisma/client';
import { CliProgress } from '../cli-progress';
import { Prisma } from '@prisma/client';

export interface ICounsel {
  updateCounselPaymentType: () => void;
  updateCounselAddPrice: () => void;
}

export class Counsel implements ICounsel {
  prisma: PrismaClient;

  constructor() {
    this.prisma = new PrismaClient();
  }

  public async updateCounselPaymentType() {
    const cliProgress = new CliProgress();

    try {
      cliProgress.create();
      cliProgress.start(1);

      // 병원 관리자들
      const counsels = await this.prisma.counsel.findMany({
        where: {
          isDelete: false,
        },
        include: {
          package: true,
        },
      });

      for (let i = 0, len = counsels.length; i < len; i++) {
        const data: Prisma.CounselUpdateInput = {};
        if (!counsels[i].paymentType && counsels[i].package) {
          data.paymentType = counsels[i].package.paymentType;
        }
        await this.prisma.counsel.update({
          data,
          where: {
            id: counsels[i].id,
          },
        });
        console.log(i + 1);
      }

      console.log(counsels.length);

      cliProgress.increment({ text: 'updateCounsel' });
      cliProgress.stop();
    } catch (error) {
      throw Error(error);
    }
  }

  public async updateCounselAddPrice() {
    const cliProgress = new CliProgress();

    try {
      cliProgress.create();
      cliProgress.start(1);

      // 병원 관리자들
      const counsels = await this.prisma.counsel.findMany({
        where: {
          isDelete: false,
        },
        include: {
          package: true,
        },
      });

      for (let i = 0, len = counsels.length; i < len; i++) {
        const data: Prisma.CounselUpdateInput = {};
        const addPrice = `${
          +counsels[i].totalPrice - +counsels[i].baseSelectPrice
        }`;
        if (addPrice !== counsels[i].addPrice) {
          data.addPrice = addPrice;
        }
        await this.prisma.counsel.update({
          data,
          where: {
            id: counsels[i].id,
          },
        });
        console.log(i + 1);
      }

      console.log(counsels.length);

      cliProgress.increment({ text: 'updateCounsel' });
      cliProgress.stop();
    } catch (error) {
      throw Error(error);
    }
  }
}
