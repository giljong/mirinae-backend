import { PrismaClient } from '.prisma/client';
import { CliProgress } from '../cli-progress';
import { Prisma } from '@prisma/client';

export interface IPlatformAdmin {
  createPlatformAdmin: () => void;
}

const fakerPlatformAdmin = (): Prisma.PlatformAdminCreateInput => ({
  id: 'cl46km2lv0002d8g6sa8d279i',
  role: 'PLATFORM_ADMIN',
  email: 'master@lawdians.com',
  password: '$2b$10$4CUjV3eocz3xxAdFv0EwTefd1sCj6OH6AirlhN/TRq/CqUPahFTP.',
  name: '마스터',
  phone: '01000000000',
  otpSecret: 'HRDCKXKCKZ4FCVZSHYXVIZD2EFRFWRKM',
  platformAdminRoles: {
    connect: {
      name: 'MASTER',
    },
  },
});

export class PlatformAdmin implements IPlatformAdmin {
  prisma: PrismaClient;

  constructor() {
    this.prisma = new PrismaClient();
  }

  public async createPlatformAdmin() {
    const cliProgress = new CliProgress();

    try {
      cliProgress.create();
      cliProgress.start(1);

      await this.prisma.$connect();

      const count = await this.prisma.platformAdmin.count();

      if (count < 1) {
        await this.prisma.platformAdmin.create({
          data: fakerPlatformAdmin(),
        });
      } else {
        console.log('관리자 이미 존재함.');
      }

      cliProgress.increment({ text: 'createPlatformAdmin' });
      cliProgress.stop();
    } catch (e) {
      throw Error(e);
    }
  }
}
