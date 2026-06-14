import { Prisma, PrismaClient } from '.prisma/client';
import { CliProgress } from '../cli-progress';
import { HttpService } from '@nestjs/axios';
import Redis from 'ioredis';
import { firstValueFrom } from 'rxjs';

export interface IClinicDevice {
  createClinicDevice: () => void;
  connectClinicDeviceToHospital: () => void;
}

export class ClinicDevice implements IClinicDevice {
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

  public async createClinicDevice() {
    const cliProgress = new CliProgress();

    try {
      cliProgress.create();
      cliProgress.start(1);

      await this.prisma.$connect();

      const clinicDeviceCount = await this.prisma.clinicDevice.count();

      if (clinicDeviceCount < 1) {
        const { data } = await this.httpService
          .get(
            `http://apis.data.go.kr/B551182/codeInfoService/getMedicEquipmentCodeList?ServiceKey=Z2i9KN2ZaQt4Aqoe9x5fyh0%2BHdEFTD%2FbMXRqPBd5orxlw1Pu2SnmUkYV4UbjFPavLeGTs4pe%2BysKh4ckk4vRWg%3D%3D&pageNo=1&numOfRows=40&_type=json`,
          )
          .toPromise();

        const devices = data.response.body.items.item;

        const filtered = devices.filter(
          (item) => item.oftCdNm !== '怨⑤？？？？？寃？？？ш린',
        );

        await this.prisma.clinicDevice.createMany({
          data: filtered.map((item) => ({
            code: item.oftCd,
            name: item.oftCdNm,
          })),
        });
      } else {
        console.log('의료 장비 이미 존재함.');
      }

      cliProgress.increment({ text: 'createClinicDevice' });
      cliProgress.stop();
    } catch (e) {
      throw Error(e);
    }
  }

  public async connectClinicDeviceToHospital() {
    const cliProgress = new CliProgress();

    try {
      cliProgress.create();
      cliProgress.start(1);

      await this.prisma.$connect();

      const hospitals = await this.prisma.hospital.findMany({
        where: { ykiho: { not: null } },
      });

      console.log(hospitals.length);

      for (let i = 256, len = hospitals.length; i < len; i++) {
        try {
          const { data } = await firstValueFrom(
            this.httpService.get(
              `http://apis.data.go.kr/B551182/MadmDtlInfoService/getMedOftInfo?serviceKey=Z2i9KN2ZaQt4Aqoe9x5fyh0%2BHdEFTD%2FbMXRqPBd5orxlw1Pu2SnmUkYV4UbjFPavLeGTs4pe%2BysKh4ckk4vRWg%3D%3D&numberOfRows=40&ykiho=${hospitals[i].ykiho}`,
            ),
          );

          const devices = data?.response?.body?.items?.item;
          console.log(devices);

          if (!devices) {
            console.log(i);
            continue;
          }

          const updateData: Prisma.HospitalUpdateInput = {};

          if (Array.isArray(devices)) {
            updateData.clinicDevices = {
              connect: devices.map((v) => ({ code: v.oftCd })),
            };
          } else {
            updateData.clinicDevices = { connect: { code: devices.oftCd } };
          }

          try {
            await this.prisma.hospital.update({
              where: { id: hospitals[i].id },
              data: updateData,
            });
          } catch (error) {
            console.log(devices);
          }

          console.log(i);
        } catch (error) {
          console.log(error.message ? error.message : `${error}`);
          i--;
          console.log('retry: ', i + 1);
        }
      }

      cliProgress.increment({ text: 'connectClinicDeviceToHospital' });
      cliProgress.stop();
    } catch (e) {
      throw Error(e);
    }
  }
}
