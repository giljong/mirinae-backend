import { PrismaClient } from '.prisma/client';
import { CliProgress } from '../cli-progress';
import { Prisma } from '@prisma/client';

export interface IPolicyPosition {
  createPolicyPosition: () => void;
}

const fakerPolicyPosition = (): Prisma.PolicyPositionCreateInput[] => [
  {
    kind: 'counsel',
  },
  {
    kind: 'reserver',
  },
];

export class PolicyPosition implements IPolicyPosition {
  prisma: PrismaClient;

  constructor() {
    this.prisma = new PrismaClient();
  }

  public async createPolicyPosition() {
    const cliProgress = new CliProgress();

    try {
      cliProgress.create();
      cliProgress.start(1);

      await this.prisma.$connect();

      const policyPositionCount = await this.prisma.policyPosition.count();

      if (policyPositionCount < 1) {
        await this.prisma.policyPosition.createMany({
          data: fakerPolicyPosition(),
        });
      } else {
        console.log('약관 위치 이미 존재함.');
      }

      cliProgress.increment({ text: 'createPolicyPosition' });
      cliProgress.stop();
    } catch (e) {
      throw Error(e);
    }
  }
}
