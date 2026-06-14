import { PrismaClient } from '.prisma/client';
import { CliProgress } from '../cli-progress';
import { Prisma } from '@prisma/client';

export interface IPlatformAdminRole {
  createPlatformAdminRole: () => void;
}

const fakerPlatformAdminRole = (): Prisma.PlatformAdminRoleCreateInput[] => [
  {
    name: 'MASTER',
  },
  {
    name: 'READ_ADMIN',
  },
  {
    name: 'WRITE_ADMIN',
  },
  {
    name: 'READ_USER',
  },
  {
    name: 'WRITE_USER',
  },
  {
    name: 'READ_INQUIRY',
  },
  {
    name: 'WRITE_INQUIRY',
  },
  {
    name: 'READ_FAQ',
  },
  {
    name: 'WRITE_FAQ',
  },
  {
    name: 'READ_NOTICE',
  },
  {
    name: 'WRITE_NOTICE',
  },
  {
    name: 'READ_POLICY',
  },
  {
    name: 'WRITE_POLICY',
  },
  {
    name: 'READ_HOSPITAL',
  },
  {
    name: 'WRITE_HOSPITAL',
  },
  {
    name: 'READ_CHECKUP_TYPE',
  },
  {
    name: 'WRITE_CHECKUP_TYPE',
  },
  {
    name: 'READ_PACKAGE',
  },
  {
    name: 'WRITE_PACKAGE',
  },
  {
    name: 'READ_COUNSEL',
  },
  {
    name: 'WRITE_COUNSEL',
  },
  {
    name: 'READ_ENTERPRISE',
  },
  {
    name: 'WRITE_ENTERPRISE',
  },
  {
    name: 'READ_SALES',
  },
  {
    name: 'WRITE_SALES',
  },
  {
    name: 'READ_HEALTH_INFO',
  },
  {
    name: 'WRITE_HEALTH_INFO',
  },
  {
    name: 'READ_BANNER',
  },
  {
    name: 'WRITE_BANNER',
  },
  {
    name: 'READ_PARTNERSHIP_INQUIRY',
  },
  {
    name: 'WRITE_PARTNERSHIP_INQUIRY',
  },
  {
    name: 'READ_REVIEW',
  },
  {
    name: 'WRITE_REVIEW',
  },
  {
    name: 'READ_RESERVER',
  },
  {
    name: 'WRITE_RESERVER',
  },
  {
    name: 'READ_EVENT',
  },
  {
    name: 'WRITE_EVENT',
  },
  {
    name: 'READ_PROMOTION',
  },
  {
    name: 'WRITE_PROMOTION',
  },
];

export class PlatformAdminRole implements IPlatformAdminRole {
  prisma: PrismaClient;

  constructor() {
    this.prisma = new PrismaClient();
  }

  public async createPlatformAdminRole() {
    const cliProgress = new CliProgress();

    try {
      cliProgress.create();
      cliProgress.start(1);

      const platformAdminRoleCount =
        await this.prisma.platformAdminRole.count();

      if (platformAdminRoleCount < fakerPlatformAdminRole().length) {
        await this.prisma.platformAdminRole.createMany({
          data: fakerPlatformAdminRole(),
          skipDuplicates: true,
        });
      } else {
        console.log('관리자 권한 이미 존재함.');
      }

      cliProgress.increment({ text: 'createPlatformAdminRole' });
      cliProgress.stop();
    } catch (e) {
      throw Error(e);
    }
  }
}
