import { PrismaClient } from '.prisma/client';
import { CliProgress } from '../cli-progress';
import { HttpService } from '@nestjs/axios';
import Redis from 'ioredis';
import { checkup } from '../../../../src/utils/checkup.constant';

export interface IPackage {
  createPackageToRedis: () => void;
  deletePackageToRedis: () => void;
}

export class Package implements IPackage {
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

  // geo redis 패키지 name
  private createGeoRedisPackageName(
    price: string,
    id: number,
    gender?: string,
  ) {
    return (
      'PRICE=' +
      '0'.repeat(12 - `${price}`.length) +
      price +
      'GENDER=' +
      `${!gender ? 0 : gender === 'MALE' ? 1 : 2}` +
      'PACKAGE=' +
      `${id}`
    );
  }

  public async createPackageToRedis() {
    const cliProgress = new CliProgress();

    try {
      cliProgress.create();
      cliProgress.start(1);

      await this.prisma.$connect();

      const packages = await this.prisma.$queryRaw<
        { id: number }[]
      >`SELECT id FROM package WHERE isDelete IS FALSE and isVisible IS TRUE ORDER BY ABS(price)`;

      for (let i = 0, len = packages.length; i < len; i++) {
        try {
          console.log('시작', packages[i].id);

          const pack = await this.prisma.package.findFirst({
            where: { id: packages[i].id, isDelete: false, isVisible: true },
            include: {
              event: true,
              packageBases: {
                where: { isDelete: false },
                include: {
                  packageToCheckupSmallTypes: {
                    where: {
                      isDelete: false,
                      checkupSmallType: { isDelete: false },
                    },
                    include: { checkupSmallType: true },
                  },
                },
              },
              packageChoices: {
                where: { isDelete: false },
                include: {
                  packageToCheckupSmallTypes: {
                    where: {
                      isDelete: false,
                      checkupSmallType: { isDelete: false },
                    },
                    include: { checkupSmallType: true },
                  },
                },
              },
              packageAdds: {
                where: { isDelete: false },
                include: {
                  packageToCheckupSmallTypes: {
                    where: {
                      isDelete: false,
                      checkupSmallType: { isDelete: false },
                    },
                    include: { checkupSmallType: true },
                  },
                },
              },
              hospital: {
                include: {
                  hospitalImages: { where: { kind: 'THUMBNAIL' } },
                },
              },
              enterprises: true,
            },
          });

          const checkupList = checkup;

          const checkupTypes = [];
          const [bases, choice, add] = await Promise.all([
            pack.packageBases.map((v) => v.packageToCheckupSmallTypes).flat(),
            pack.packageChoices.map((v) => v.packageToCheckupSmallTypes).flat(),
            pack.packageAdds.map((v) => v.packageToCheckupSmallTypes).flat(),
          ]);

          await Promise.all([
            bases.map((v2) => {
              checkupList.map((key) => {
                if (
                  v2.checkupSmallType.name.includes(key) &&
                  !checkupTypes.includes(key)
                ) {
                  checkupTypes.push(key);
                }
              });
            }),
            choice.map((v2) => {
              checkupList.map((key) => {
                if (
                  v2.checkupSmallType.name.includes(key) &&
                  !checkupTypes.includes(key)
                ) {
                  checkupTypes.push(key);
                }
              });
            }),
            add.map((v2) => {
              checkupList.map((key) => {
                if (
                  v2.checkupSmallType.name.includes(key) &&
                  !checkupTypes.includes(key)
                ) {
                  checkupTypes.push(key);
                }
              });
            }),
          ]);

          // redisPackage
          const obj = {
            id: pack.id,
            name: pack.name,
            type: pack.type,
            price: pack.price,
            gender: pack.gender,
            hospitalCode: pack.hospital.code,
            hospitalName: pack.hospital.name,
            zip: pack.hospital.zip,
            address: pack.hospital.address,
            addressDetail: pack.hospital.addressDetail,
            longitude: pack.hospital.longitude,
            latitude: pack.hospital.latitude,
            packageBaseCount: pack.packageBases.reduce(
              (a, c) => a + c.packageToCheckupSmallTypes.length,
              0,
            ),
            requiredChoiceCount: pack.requiredChoiceCount,
            siDoCd: pack.hospital.siDoCd,
            thumbnail:
              pack.hospital.hospitalImages &&
              pack.hospital.hospitalImages.length > 0
                ? pack.hospital.hospitalImages[0].name
                : null,
            clCd: pack.hospital.hospitalClassId,
            enterprises:
              pack.enterprises && pack.enterprises.length > 0
                ? JSON.stringify(pack.enterprises.map((v) => v.id))
                : null,
            discountPrice: pack.discountPrice,
            isEvent: !!pack.event,
            paymentType: pack.paymentType,
            checkupTypes: JSON.stringify(checkupTypes),
            viewCount: pack.viewCount,
          };

          const redisName = this.createGeoRedisPackageName(
            pack.price,
            pack.id,
            pack.gender,
          );

          await Promise.all([
            // geoadd
            this.redis.geoadd(
              'package',
              pack.hospital.longitude,
              pack.hospital.latitude,
              redisName,
            ),
            // SI_DO=
            this.redis.geoadd(
              `PACKAGE_SI_DO=${pack.hospital.siDoCd}`,
              pack.hospital.longitude,
              pack.hospital.latitude,
              redisName,
            ),
            // hset
            this.redis.hset(`PACKAGE=${pack.id}`, obj),
          ]);

          console.log('완료: ', i);
        } catch (error) {
          console.log(error.message ? error.message : `${error}`);
          i--;
          console.log('retry: ', i + 1);
        }
      }

      cliProgress.increment({ text: 'createPackageToRedis' });
      cliProgress.stop();
    } catch (e) {
      throw Error(e);
    }
  }

  public async deletePackageToRedis() {
    const cliProgress = new CliProgress();

    try {
      cliProgress.create();
      cliProgress.start(1);

      await this.prisma.$connect();

      const keys = await this.redis.keys('P*');

      for (const item of keys) {
        await this.redis.del(item);
      }

      cliProgress.increment({ text: 'deletePackageToRedis' });
      cliProgress.stop();
    } catch (e) {
      throw Error(e);
    }
  }
}
