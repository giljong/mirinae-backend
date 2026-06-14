import { PrismaClient } from '.prisma/client';
import { CliProgress } from '../cli-progress';
import { Prisma } from '@prisma/client';
import { HttpService } from '@nestjs/axios';
import Redis from 'ioredis';

export interface ISiDo {
  createSiDo: () => void;
  setHospitalBySiDoToRedis: () => void;
}

export class SiDo implements ISiDo {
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

  public async createSiDo() {
    const cliProgress = new CliProgress();

    try {
      cliProgress.create();
      cliProgress.start(1);

      await this.prisma.$connect();

      const siDoCount = await this.prisma.siDo.count();

      if (siDoCount < 1) {
        const { data } = await this.httpService
          .get(
            `http://openapi1.nhis.or.kr/openapi/service/rest/CodeService/getSiDoList?ServiceKey=${this.serviceKey}&_type=json&numOfRows=18`, // 시도 코드 totalCount : 18
          )
          .toPromise();

        const siDoArr: { siDoCd: number; siDoNm: string }[] =
          data.response.body.items.item;

        await this.prisma.siDo.createMany({ data: siDoArr });
      } else {
        console.log('시도 종류 이미 존재함.');
      }

      cliProgress.increment({ text: 'createSiDo' });
      cliProgress.stop();
    } catch (e) {
      throw Error(e);
    }
  }

  public async setHospitalBySiDoToRedis() {
    const cliProgress = new CliProgress();

    try {
      cliProgress.create();
      cliProgress.start(1);

      await this.prisma.$connect();
      const siDos = await this.prisma.siDo.findMany({
        include: { hospitals: true },
      });

      for (const item of siDos) {
        const key = `SI_DO=${item.siDoCd}`;

        const hospitals = item.hospitals.map((v) => ({
          longitude: v.longitude,
          latitude: v.latitude,
          name: v.code,
        }));

        for (const v of hospitals) {
          if (v.latitude !== 0 && v.longitude !== 0) {
            try {
              await this.redis.geoadd(key, v.longitude, v.latitude, v.name);
            } catch (e) {
              console.log('geoadd', e);
            }
          }
        }
      }

      cliProgress.increment({ text: 'setHospitalBySiDoToRedis' });
      cliProgress.stop();
    } catch (e) {
      throw Error(e);
    }
  }
}
