import { CliProgress } from '../cli-progress';
import { Prisma, PrismaClient } from '@prisma/client';

export interface ICheckupLargeType {
  createCheckupLargeType: () => void;
}

const fakerCheckupLargeType = (): Prisma.CheckupLargeTypeCreateInput[] => [
  {
    name: '기본 검사',
  },
  {
    name: '정밀 검사',
  },
];

export class CheckupLargeType implements ICheckupLargeType {
  prisma: PrismaClient;

  constructor() {
    this.prisma = new PrismaClient();
  }

  public async createCheckupLargeType() {
    const cliProgress = new CliProgress();

    try {
      cliProgress.create();
      cliProgress.start(1);

      await this.prisma.$connect();

      const checkupLargeTypeCount = await this.prisma.checkupLargeType.count();

      if (checkupLargeTypeCount < 1) {
        await this.prisma.$transaction(async (tx) => {
          await tx.checkupLargeType.createMany({
            data: fakerCheckupLargeType(),
          });

          const checkupLargeType = await tx.checkupLargeType.findFirst();
          if (checkupLargeType) {
            await tx.checkupMediumType.updateMany({
              data: { checkupLargeTypeId: checkupLargeType.id },
            });
          }
        });
      } else {
        console.log('검진 대분류 이미 존재함.');
      }

      cliProgress.increment({ text: 'createCheckupLargeType' });
      cliProgress.stop();
    } catch (e) {
      throw Error(e);
    }
  }
}
