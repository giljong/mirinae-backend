import { PrismaClient } from '.prisma/client';
import { CliProgress } from '../cli-progress';
import { HttpService } from '@nestjs/axios';
import Redis from 'ioredis';

export interface IHospitalClass {
  createHospitalClass: () => void;
  createHospitalClassToRedis: () => void;
}

export class HospitalClass implements IHospitalClass {
  prisma: PrismaClient;
  httpService: HttpService;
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

  public async createHospitalClass() {
    const cliProgress = new CliProgress();

    try {
      cliProgress.create();
      cliProgress.start(1);

      await this.prisma.$connect();

      const HospitalClassCount = await this.prisma.hospitalClass.count();

      if (HospitalClassCount < 1) {
        const redisKeys = await this.redis.keys('*');

        const hospitalKeys = redisKeys.filter((item) => !isNaN(+item));

        const bases = await Promise.all(
          hospitalKeys.map((key) => {
            return this.redis.hgetall(key);
          }),
        );

        const redisHospitals = bases.filter((item) => item.clCd && item.clCdNm);

        const classes = new Set();

        for (let i = 0, len = redisHospitals.length; i < len; i++) {
          try {
            console.log('시작', redisHospitals[i].code);

            if (!classes.has(redisHospitals[i].clCd)) {
              classes.add(redisHospitals[i].clCd);

              await this.prisma.hospitalClass.create({
                data: {
                  id: +redisHospitals[i].clCd,
                  name: redisHospitals[i].clCdNm,
                },
              });
            }

            await this.prisma.hospital.update({
              where: { code: +redisHospitals[i].code },
              data: {
                hospitalClass: { connect: { id: +redisHospitals[i].clCd } },
              },
            });

            console.log('완료: ', i);
          } catch (error) {
            console.log(error.message ? error.message : `${error}`);
            i--;
            console.log('retry: ', i + 1);
          }
        }
      } else {
        console.log('병원 등급 이미 존재함');
      }

      cliProgress.increment({ text: 'createHospitalClass' });
      cliProgress.stop();
    } catch (e) {
      throw Error(e);
    }
  }

  public async createHospitalClassToRedis() {
    const cliProgress = new CliProgress();

    try {
      cliProgress.create();
      cliProgress.start(1);

      await this.prisma.$connect();

      const hospitals = await this.prisma.hospital.findMany({
        where: { hospitalClassId: { not: null } },
        include: { hospitalClass: true },
      });

      for (let i = 0, len = hospitals.length; i < len; i++) {
        try {
          console.log('시작', hospitals[i].code);

          const key = `${hospitals[i].code}`;
          const obj = {
            clCd: hospitals[i].hospitalClass.id,
            clCdNm: hospitals[i].hospitalClass.name,
          };

          await this.redis.hset(key, obj);

          console.log('완료: ', i);
        } catch (error) {
          console.log(error.message ? error.message : `${error}`);
          i--;
          console.log('retry: ', i + 1);
        }
      }

      cliProgress.increment({ text: 'createHospitalClassToRedis' });
      cliProgress.stop();
    } catch (e) {
      throw Error(e);
    }
  }
}
