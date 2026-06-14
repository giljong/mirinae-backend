import { PrismaClient } from '.prisma/client';
import { CliProgress } from '../cli-progress';
import { Prisma } from '@prisma/client';
import { HttpService } from '@nestjs/axios';
import Redis from 'ioredis';

export interface IClinicType {
  createClinicType: () => void;
  connectHospitalToClinicType: () => void;
  setClinicTypeToRedis: () => void;
}

const clinicTypes: Prisma.ClinicTypeCreateInput[] = [
  {
    // code: 'bcExmdChrgTypeCd',
    name: '유방암검진',
    image: '',
  },
  {
    // code: 'ccExmdChrgTypeCd',
    name: '대장암검진',
    image: '',
  },
  {
    // code: 'cvxcaExmdChrgTypeCd',
    name: '자궁경부암검진',
    image: '',
  },
  {
    // code: 'grenChrgTypeCd',
    name: '일반검진',
    image: '',
  },
  {
    // code: 'ichkChrgTypeCd',
    name: '영유아검진',
    image: '',
  },
  {
    // code: 'lvcaExmdChrgTypeCd',
    name: '간암검진',
    image: '',
  },
  {
    // code: 'mchkChrgTypeCd',
    name: '구강검진',
    image: '',
  },
  {
    // code: 'stmcaExmdChrgTypeCd',
    name: '위암검진',
    image: '',
  },
];

export class ClinicType implements IClinicType {
  prisma: PrismaClient;
  httpService: HttpService;
  private serviceKey = process.env.SERVICE_KEY;
  redis: Redis;

  constructor() {
    this.prisma = new PrismaClient();
    this.httpService = new HttpService();
    this.redis = new Redis({
      host: process.env.REDIS_HOST,
      port: +process.env.REDIS_PORT,
      password: process.env.REDIS_PASSWORD,
    });
  }

  public async createClinicType() {
    const cliProgress = new CliProgress();

    try {
      cliProgress.create();
      cliProgress.start(1);

      await this.prisma.$connect();

      const clinicTypeCount = await this.prisma.clinicType.count();

      if (clinicTypeCount < 1) {
        await this.prisma.clinicType.createMany({ data: clinicTypes });
      } else {
        console.log('검진 항목 이미 존재함.');
      }

      cliProgress.increment({ text: 'createClinicType' });
      cliProgress.stop();
    } catch (e) {
      throw Error(e);
    }
  }

  public async connectHospitalToClinicType() {
    const cliProgress = new CliProgress();
    try {
      cliProgress.create();
      cliProgress.start(1);

      const redisKeys = await this.redis.keys('*');
      const hospitalKeys = redisKeys.filter((item) => !isNaN(+item));

      const hospitalValue = await Promise.all(
        hospitalKeys.map((key) => {
          return this.redis.hgetall(key);
        }),
      );

      const type1 = hospitalValue.filter(
        (item) => item.bcExmdChrgTypeCd !== '0',
      );

      for (let i = 0, len = type1.length; i < len; i++) {
        await this.prisma.hospital.update({
          where: { code: +type1[i].code },
          data: {
            clinicTypes: { connect: { id: 1 } },
          },
        });

        console.log('type1', i);
      }

      console.log('type1 complete');

      const type2 = hospitalValue.filter(
        (item) => item.ccExmdChrgTypeCd !== '0',
      );

      for (let i = 0, len = type2.length; i < len; i++) {
        await this.prisma.hospital.update({
          where: { code: +type2[i].code },
          data: {
            clinicTypes: { connect: { id: 2 } },
          },
        });

        console.log('type2', i);
      }

      console.log('type2 complete');

      const type3 = hospitalValue.filter(
        (item) => item.cvxcaExmdChrgTypeCd !== '0',
      );

      for (let i = 0, len = type3.length; i < len; i++) {
        await this.prisma.hospital.update({
          where: { code: +type3[i].code },
          data: {
            clinicTypes: { connect: { id: 3 } },
          },
        });

        console.log('type3', i);
      }

      console.log('type3 complete');

      const type4 = hospitalValue.filter((item) => item.grenChrgTypeCd !== '0');

      for (let i = 0, len = type4.length; i < len; i++) {
        await this.prisma.hospital.update({
          where: { code: +type4[i].code },
          data: {
            clinicTypes: { connect: { id: 4 } },
          },
        });

        console.log('type4', i);
      }

      console.log('type4 complete');

      const type5 = hospitalValue.filter((item) => item.ichkChrgTypeCd !== '0');

      for (let i = 0, len = type5.length; i < len; i++) {
        await this.prisma.hospital.update({
          where: { code: +type5[i].code },
          data: {
            clinicTypes: { connect: { id: 5 } },
          },
        });

        console.log('type5', i);
      }

      console.log('type5 complete');

      const type6 = hospitalValue.filter(
        (item) => item.lvcaExmdChrgTypeCd !== '0',
      );

      for (let i = 0, len = type6.length; i < len; i++) {
        await this.prisma.hospital.update({
          where: { code: +type6[i].code },
          data: {
            clinicTypes: { connect: { id: 6 } },
          },
        });

        console.log('type6', i);
      }

      console.log('type6 complete');

      const type7 = hospitalValue.filter((item) => item.mchkChrgTypeCd !== '0');

      for (let i = 0, len = type7.length; i < len; i++) {
        await this.prisma.hospital.update({
          where: { code: +type7[i].code },
          data: {
            clinicTypes: { connect: { id: 7 } },
          },
        });

        console.log('type7', i);
      }

      console.log('type7 complete');

      const type8 = hospitalValue.filter(
        (item) => item.stmcaExmdChrgTypeCd !== '0',
      );

      for (let i = 0, len = type8.length; i < len; i++) {
        await this.prisma.hospital.update({
          where: { code: +type8[i].code },
          data: {
            clinicTypes: { connect: { id: 8 } },
          },
        });

        console.log('type8', i);
      }

      console.log('type8 complete');

      cliProgress.increment({ text: 'connectHospitalToClinicType' });
      cliProgress.stop();
    } catch (e) {
      throw Error(e);
    }
  }

  public async setClinicTypeToRedis() {
    const cliProgress = new CliProgress();

    try {
      cliProgress.create();
      cliProgress.start(1);

      await this.prisma.$connect();
      const clinicTypes = await this.prisma.clinicType.findMany({
        include: { hospitals: { select: { code: true } } },
        orderBy: { index: 'asc' },
      });

      const transactionArr = [];
      for (const item of clinicTypes) {
        const key = `CLINIC_TYPE=${item.id}`;

        const hmcNos = item.hospitals.map((v) => v.code);

        transactionArr.push(this.redis.rpush(key, ...hmcNos));
      }

      await Promise.all(transactionArr);

      cliProgress.increment({ text: 'setClinicTypeToRedis' });
      cliProgress.stop();
    } catch (e) {
      throw Error(e);
    }
  }
}
