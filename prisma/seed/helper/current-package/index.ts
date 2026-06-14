import { PrismaClient } from '.prisma/client';
import { CliProgress } from '../cli-progress';
import { HttpService } from '@nestjs/axios';
import Redis from 'ioredis';
import { RedisPackage } from 'src/models';
import * as moment from 'moment';

export interface ICurrentPackage {
  createCurrentPackagesToRedis: () => void;
}
// 시간 숫자로 바꾸기
const dateToNum = (date: Date) => {
  return +moment(date).format('YYYYMMDDHHmmss');
};

enum Gender {
  MALE = 'MALE',
  FEMALE = 'FEMALE',
}

export class CurrentPackage implements ICurrentPackage {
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

  // 배열에서 랜덤한 값 추출
  private getRandomValue = (
    enumeration: typeof Gender | number[] | string[],
  ) => {
    const values = Object.keys(enumeration);
    const enumKey = values[Math.floor(Math.random() * values.length)];
    return enumeration[enumKey];
  };

  // geo redis 패키지 name
  private createCurrentGeoRedisPackageName(id: number) {
    return 'CURRENT=' + `${id}`;
  }

  private roundNumber10(number: number) {
    return Math.round((number + Number.EPSILON) * 10) / 10;
  }

  public async createCurrentPackagesToRedis() {
    const cliProgress = new CliProgress();

    try {
      cliProgress.create();
      cliProgress.start(1);

      await this.prisma.$connect();

      const latitude = 35.824783;
      const longitude = 128.527381;

      //원하는 패키지 얻어오기
      const mainKey = 'package';
      const redisPackageKeys = await this.redis.georadius(
        mainKey,
        longitude,
        latitude,
        640,
        'km',
        'asc',
        'WITHDIST',
      );
      // 타입 지정
      const currentBase = redisPackageKeys as string[][];
      // 반환 값 변경
      const currentPackages = await Promise.all(
        currentBase.map(async (id, idx) => {
          const packageId = id[0].slice(id[0].indexOf('PACKAGE='));
          const value = (await this.redis.hgetall(packageId)) as unknown as {
            createdAt: Date;
            packageId: number;
          } & RedisPackage;
          const clCd = value.clCd ? +value.clCd : null;
          const time = new Date(Date.now() - 1000 * 60 * 60 * idx);
          return {
            ...value,
            distance: this.roundNumber10(+id[1]),
            clCd: clCd,
            createdAt: time,
          };
        }),
      );

      const sortedPackages = currentPackages.sort(
        (a, b) => dateToNum(a.createdAt) - dateToNum(b.createdAt),
      );
      let next = 1;
      if (sortedPackages.length) {
        if (sortedPackages.length < 20) {
          next = +sortedPackages[sortedPackages.length - 1].id + 1;
        } else {
          next = sortedPackages[0].id;
        }
      }
      const a = sortedPackages.concat(sortedPackages);

      // 배열 셔플
      const shuffleArray = (array: RedisPackage[]) => {
        for (let loop = array.length - 1; loop >= 0; loop--) {
          const randomNum = Math.floor(Math.random() * (loop + 1));
          const randomArrayItem = array[randomNum];

          array[randomNum] = array[loop];
          array[loop] = randomArrayItem;
        }
        return array;
      };
      // 20개 추출
      const random = shuffleArray(a).filter((v) => v.type === 'NORMAL');
      const extRedisPackages = [] as unknown as RedisPackage[];
      random.some((e, idx) => {
        if (idx < 20) {
          extRedisPackages.push(e);
          return false;
        }
      });

      // 랜덤한 나이대와 종합의 경우 랜덤한 성별 매칭
      const matchedPackages = await Promise.all(
        extRedisPackages.map(async (v, idx) => {
          delete v['enterprises'];
          const ageArr = [20, 30, 40, 50, 60, 70, 80];
          const nameArr = [
            '김',
            '이',
            '박',
            '최',
            '정',
            '강',
            '조',
            '윤',
            '장',
            '임',
            '한',
            '오',
            '서',
            '신',
            '권',
            '황',
            '안',
            '채',
            '길',
          ];
          return {
            ...v,
            age: this.getRandomValue(ageArr),
            userGender: !v.gender
              ? this.getRandomValue(Gender)
              : v.gender === 'MALE'
              ? 'MALE'
              : 'FEMALE',
            createdAt: new Date(),
            userName: this.getRandomValue(nameArr) + '**',
            id: idx + 1,
            packageId: v.id,
          };
        }),
      );
      // console.log(matchedPackages);
      // redis 셋팅
      const filterdPackages = matchedPackages.filter((v) => v);
      await Promise.all(
        filterdPackages.map((v) => {
          const geoValue = {
            latitude: +v.latitude,
            longitude: +v.longitude,
            name: this.createCurrentGeoRedisPackageName(v.id),
          };
          this.redis.geoadd(
            'current',
            geoValue.longitude,
            geoValue.latitude,
            geoValue.name,
          );
          this.redis.geoadd(
            `CURRENT_SI_DO=${v.siDoCd}`,
            geoValue.longitude,
            geoValue.latitude,
            geoValue.name,
          );
          this.redis.hset(`CURRENT=${v.id}`, v);
        }),
      );
    } catch (e) {
      throw Error(e);
    }
  }
}
