import { PrismaClient } from '.prisma/client';
import { CliProgress } from '../cli-progress';
import { Prisma } from '@prisma/client';

export interface IEnterpriseAdmin {
  updateEnterpriseAdmin: () => void;
}

export class EnterpriseAdmin implements IEnterpriseAdmin {
  prisma: PrismaClient;

  constructor() {
    this.prisma = new PrismaClient();
  }

  public async updateEnterpriseAdmin() {
    const cliProgress = new CliProgress();

    try {
      cliProgress.create();
      cliProgress.start(1);

      // 기업 관리자들
      const enterpriseAdmins = await this.prisma.enterpriseAdmin.findMany({
        where: {
          isDelete: false,
        },
        include: { enterprise: true },
      });

      for (let i = 0, len = enterpriseAdmins.length; i < len; i++) {
        const data: Prisma.EnterpriseAdminUpdateInput = {};

        if (
          !enterpriseAdmins[i].name &&
          enterpriseAdmins[i].enterprise.managerName
        ) {
          data.name = enterpriseAdmins[i].enterprise.managerName;
        }

        if (
          !enterpriseAdmins[i].phone &&
          enterpriseAdmins[i].enterprise.managerPhone
        ) {
          data.phone = enterpriseAdmins[i].enterprise.managerPhone;
        }

        await this.prisma.enterpriseAdmin.update({
          data,
          where: {
            email: enterpriseAdmins[i].email,
          },
        });
        console.log(i + 1);
      }

      console.log(enterpriseAdmins.length);

      cliProgress.increment({ text: 'updateEnterpriseAdmin' });
      cliProgress.stop();
    } catch (error) {
      throw Error(error);
    }
  }
}
