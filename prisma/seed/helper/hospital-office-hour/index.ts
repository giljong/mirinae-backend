import { Prisma, PrismaClient } from '.prisma/client';
import { CliProgress } from '../cli-progress';
import { HttpService } from '@nestjs/axios';
import Redis from 'ioredis';
import { firstValueFrom } from 'rxjs';

export interface IHospitalOfficeHour {
  createHospitalOfficeHour: () => void;
  connectHospitalOfficeHourToHospital: () => void;
}

export class HospitalOfficeHour implements IHospitalOfficeHour {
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

  public async createHospitalOfficeHour() {
    const cliProgress = new CliProgress();

    try {
      cliProgress.create();
      cliProgress.start(1);

      await this.prisma.$connect();

      const HospitalOfficeHourCount =
        await this.prisma.hospitalOfficeHour.count();

      const hospitals = await this.prisma.hospital.findMany();

      // if (HospitalOfficeHourCount < 1) {
      for (let i = 1302, len = hospitals.length; i < len; i++) {
        try {
          console.log('시작', hospitals[i].code);

          const { data: codeData } = await this.httpService
            .get(
              `http://apis.data.go.kr/openapi/service/rest/HmcSpecificInfoService/getWorkHourInfoDetail?serviceKey=Z2i9KN2ZaQt4Aqoe9x5fyh0%2BHdEFTD%2FbMXRqPBd5orxlw1Pu2SnmUkYV4UbjFPavLeGTs4pe%2BysKh4ckk4vRWg%3D%3D&ykiho=${hospitals[i].code}`,
            )
            .toPromise();

          const officeHour = codeData?.response?.body?.item;

          if (officeHour) {
            const wkdayMcareFrTm = !officeHour.wkdayMcareFrTm
              ? ''
              : officeHour.wkdayMcareFrTm.toString().length === 4
              ? `${officeHour.wkdayMcareFrTm
                  .toString()
                  .slice(0, 2)}:${officeHour.wkdayMcareFrTm
                  .toString()
                  .slice(2)}`
              : officeHour.wkdayMcareFrTm.toString();

            const wkdayRecvFrTm = !officeHour.wkdayRecvFrTm
              ? ''
              : officeHour.wkdayRecvFrTm.toString().length === 4
              ? `${officeHour.wkdayRecvFrTm
                  .toString()
                  .slice(0, 2)}:${officeHour.wkdayRecvFrTm.toString().slice(2)}`
              : officeHour.wkdayRecvFrTm.toString();

            const wkdayMcareToTm = !officeHour.wkdayMcareToTm
              ? ''
              : officeHour.wkdayMcareToTm.toString().length === 4
              ? `${officeHour.wkdayMcareToTm
                  .toString()
                  .slice(0, 2)}:${officeHour.wkdayMcareToTm
                  .toString()
                  .slice(2)}`
              : officeHour.wkdayMcareToTm.toString();

            const wkdayRecvToTm = !officeHour.wkdayRecvToTm
              ? ''
              : officeHour.wkdayRecvToTm.toString().length === 4
              ? `${officeHour.wkdayRecvToTm
                  .toString()
                  .slice(0, 2)}:${officeHour.wkdayRecvToTm.toString().slice(2)}`
              : officeHour.wkdayRecvToTm.toString();

            const weekday =
              wkdayMcareFrTm.length > 0 && wkdayMcareToTm.length > 0
                ? `${wkdayMcareFrTm} ~ ${wkdayMcareToTm}`
                : wkdayRecvFrTm.length > 0 && wkdayRecvToTm.length > 0
                ? `${wkdayRecvFrTm} ~ ${wkdayRecvToTm}`
                : '';

            console.log('평일: ', weekday);

            const satMcareFrTm = !officeHour.satMcareFrTm
              ? ''
              : officeHour.satMcareFrTm.toString().length === 4
              ? `${officeHour.satMcareFrTm
                  .toString()
                  .slice(0, 2)}:${officeHour.satMcareFrTm.toString().slice(2)}`
              : officeHour.satMcareFrTm.toString();

            const satMcareToTm = !officeHour.satMcareToTm
              ? ''
              : officeHour.satMcareToTm.toString().length === 4
              ? `${officeHour.satMcareToTm
                  .toString()
                  .slice(0, 2)}:${officeHour.satMcareToTm.toString().slice(2)}`
              : officeHour.satMcareToTm.toString();

            const satRecvFrTm = !officeHour.satRecvFrTm
              ? ''
              : officeHour.satRecvFrTm.toString().length === 4
              ? `${officeHour.satRecvFrTm
                  .toString()
                  .slice(0, 2)}:${officeHour.satRecvFrTm.toString().slice(2)}`
              : officeHour.satRecvFrTm.toString();

            const satRecvToTm = !officeHour.satRecvToTm
              ? ''
              : officeHour.satRecvToTm.toString().length === 4
              ? `${officeHour.satRecvToTm
                  .toString()
                  .slice(0, 2)}:${officeHour.satRecvToTm.toString().slice(2)}`
              : officeHour.satRecvToTm.toString();

            const saturday =
              satMcareFrTm.length > 0 && satMcareToTm.length > 0
                ? `${satMcareFrTm} ~ ${satMcareToTm}`
                : satRecvFrTm.length > 0 && satRecvToTm.length > 0
                ? `${satRecvFrTm} ~ ${satRecvToTm}`
                : '';

            console.log('토요일: ', saturday);

            const wkdayLunchFrTm = !officeHour.wkdayLunchFrTm
              ? ''
              : officeHour.wkdayLunchFrTm.toString().length === 4
              ? `${officeHour.wkdayLunchFrTm
                  .toString()
                  .slice(0, 2)}:${officeHour.wkdayLunchFrTm
                  .toString()
                  .slice(2)}`
              : officeHour.wkdayLunchFrTm.toString();

            const wkdayLunchToTm = !officeHour.wkdayLunchToTm
              ? ''
              : officeHour.wkdayLunchToTm.toString().length === 4
              ? `${officeHour.wkdayLunchToTm
                  .toString()
                  .slice(0, 2)}:${officeHour.wkdayLunchToTm
                  .toString()
                  .slice(2)}`
              : officeHour.wkdayLunchToTm.toString();

            const lunchTime =
              wkdayLunchFrTm.length > 0 && wkdayLunchToTm.length > 0
                ? `${wkdayLunchFrTm} ~ ${wkdayLunchToTm}`
                : '';

            console.log('점심: ', lunchTime);

            const sunday = officeHour.dumAllSusmdtYn === 1 ? '휴진' : '진료';

            console.log('일요일: ', sunday);

            const holiday = officeHour.hldAllSusmdtYn === 1 ? '휴진' : '진료';

            console.log('공휴일: ', holiday);

            const dayOff = officeHour.irrgSusmdtEtcComt
              ? `${officeHour.irrgSusmdtEtcComt}`
              : '';

            console.log('휴무: ', dayOff);

            const pkgPsblCnt = officeHour.pkgPsblCnt
              ? `주차 가능 대수: ${officeHour.pkgPsblCnt} 대`
              : '';

            const pkgInfo = officeHour.pkgEtcComt
              ? `기타 정보: ${officeHour.pkgEtcComt}`
              : '';

            const park =
              pkgPsblCnt.length > 0 ? `${pkgPsblCnt}\n${pkgInfo}` : pkgInfo;

            console.log('주차: ');
            console.log(park);

            await this.prisma.hospital.update({
              where: { id: hospitals[i].id },
              data: {
                park,
                hospitalOfficeHour: {
                  create: {
                    weekday,
                    saturday,
                    sunday,
                    holiday,
                    lunchTime,
                    dayOff,
                  },
                },
              },
            });

            console.log('완료: ', i);
          }
        } catch (error) {
          console.log(error.message ? error.message : `${error}`);
          i--;
          console.log('retry: ', i + 1);
        }
      }
      // } else {
      //   console.log('진료 시간 이미 존재함.');
      // }

      cliProgress.increment({ text: 'createHospitalOfficeHour' });
      cliProgress.stop();
    } catch (e) {
      throw Error(e);
    }
  }

  public async connectHospitalOfficeHourToHospital() {
    const cliProgress = new CliProgress();

    try {
      cliProgress.create();
      cliProgress.start(1);

      await this.prisma.$connect();

      // const hospitals = await this.prisma.hospital.findMany({
      //   where: { ykiho: { not: null } },
      // });

      // console.log(hospitals.length);

      // for (let i = 256, len = hospitals.length; i < len; i++) {
      //   try {
      //     const { data } = await firstValueFrom(
      //       this.httpService.get(
      //         `http://apis.data.go.kr/B551182/MadmDtlInfoService/getMedOftInfo?serviceKey=Z2i9KN2ZaQt4Aqoe9x5fyh0%2BHdEFTD%2FbMXRqPBd5orxlw1Pu2SnmUkYV4UbjFPavLeGTs4pe%2BysKh4ckk4vRWg%3D%3D&numberOfRows=40&ykiho=${hospitals[i].ykiho}`,
      //       ),
      //     );

      //     const devices = data?.response?.body?.items?.item;
      //     console.log(devices);

      //     if (!devices) {
      //       console.log(i);
      //       continue;
      //     }

      //     const updateData: Prisma.HospitalUpdateInput = {};

      //     if (Array.isArray(devices)) {
      //       updateData.HospitalOfficeHours = {
      //         connect: devices.map((v) => ({ code: v.oftCd })),
      //       };
      //     } else {
      //       updateData.HospitalOfficeHours = { connect: { code: devices.oftCd } };
      //     }

      //     try {
      //       await this.prisma.hospital.update({
      //         where: { id: hospitals[i].id },
      //         data: updateData,
      //       });
      //     } catch (error) {
      //       console.log(devices);
      //     }

      //     console.log(i);
      //   } catch (error) {
      //     console.log(error.message ? error.message : `${error}`);
      //     i--;
      //     console.log('retry: ', i + 1);
      //   }
      // }

      cliProgress.increment({ text: 'connectHospitalOfficeHourToHospital' });
      cliProgress.stop();
    } catch (e) {
      throw Error(e);
    }
  }
}
