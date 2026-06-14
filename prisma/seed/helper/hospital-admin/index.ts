import { PrismaClient } from '.prisma/client';
import { CliProgress } from '../cli-progress';
import { Prisma } from '@prisma/client';

export interface IHospitalAdmin {
  updateHospitalAdmin: () => void;
}

export class HospitalAdmin implements IHospitalAdmin {
  prisma: PrismaClient;

  constructor() {
    this.prisma = new PrismaClient();
  }

  public async updateHospitalAdmin() {
    const cliProgress = new CliProgress();

    try {
      cliProgress.create();
      cliProgress.start(1);

      // 병원 관리자들
      const hospitalAdmins = await this.prisma.hospitalAdmin.findMany({
        where: {
          isDelete: false,
        },
        include: { hospital: true },
      });

      for (let i = 0, len = hospitalAdmins.length; i < len; i++) {
        const data: Prisma.HospitalAdminUpdateInput = {};

        if (!hospitalAdmins[i].name && hospitalAdmins[i].hospital.managerName) {
          data.name = hospitalAdmins[i].hospital.managerName;
        }

        if (
          !hospitalAdmins[i].phone &&
          hospitalAdmins[i].hospital.managerPhone
        ) {
          data.phone = hospitalAdmins[i].hospital.managerPhone;
        }

        await this.prisma.hospitalAdmin.update({
          data,
          where: {
            email: hospitalAdmins[i].email,
          },
        });
        console.log(i + 1);
      }

      console.log(hospitalAdmins.length);

      cliProgress.increment({ text: 'updateHospitalAdmin' });
      cliProgress.stop();
    } catch (error) {
      throw Error(error);
    }
  }
}
