import { PrismaClient } from '.prisma/client';
import { bankSeed } from '../../temp/bank';
import { CliProgress } from '../cli-progress';

export interface IBank {
  createBank: () => void;
}

export class Bank implements IBank {
  prisma: PrismaClient;

  constructor() {
    this.prisma = new PrismaClient();
  }

  public async createBank() {
    const cliProgress = new CliProgress();

    try {
      cliProgress.create();

      await this.prisma.$connect();

      const bankCount = await this.prisma.bank.count();

      if (bankCount < 1) {
        const bankArr = bankSeed();

        const total = bankArr.length;

        cliProgress.start(total, {
          status: 'progress',
          percentage: 0,
          value: 0,
          total,
          text: 'createBank',
        });

        for (let i = 0, len = bankArr.length; i < len; i++) {
          await this.prisma.bank.create({ data: bankArr[i] });

          cliProgress.increment({
            percentage: Math.floor(((i + 1) / total) * 100),
            value: i + 1,
          });
        }
      } else {
        console.log('은행 이미 존재함.');
      }

      cliProgress.update({ status: 'complete', text: 'createBank' });
      cliProgress.stop();
    } catch (e) {
      throw Error(e);
    }
  }
}
