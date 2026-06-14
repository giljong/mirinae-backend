import { Prisma, PrismaClient } from '.prisma/client';
import { CliProgress } from '../cli-progress';
import { HttpService } from '@nestjs/axios';
import { firstValueFrom } from 'rxjs';
import { ConfigService } from '@nestjs/config';
import * as moment from 'moment';

export interface IHoliday {
  createHoliday: () => void;
}

export class Holiday implements IHoliday {
  prisma: PrismaClient;
  httpService: HttpService;
  configService: ConfigService;

  constructor() {
    this.prisma = new PrismaClient();
    this.httpService = new HttpService();
    this.configService = new ConfigService();
  }

  public async createHoliday() {
    const cliProgress = new CliProgress();

    try {
      cliProgress.create();
      cliProgress.start(1);

      await this.prisma.$connect();

      const requestUrl =
        'http://apis.data.go.kr/B090041/openapi/service/SpcdeInfoService/getRestDeInfo';
      const serviceKey = this.configService.get('DATA_API_SERVICE_KEY');

      const createData: Prisma.HolidayCreateManyInput[] = [];

      const solYear = new Date().getFullYear();
      const holidays = await this.prisma.holiday.findMany({
        where: {
          date: {
            gte: new Date(`${solYear - 1}-12-31`),
            lt: new Date(`${solYear + 1}-01-01`),
          },
        },
      });
      const holidayArr = holidays.map((v) =>
        moment(v.date).format('YYYY-MM-DD'),
      );
      for (let i = 1; i <= 12; i++) {
        console.log(`${i}월 공휴일 조회`);
        try {
          const { data } = await firstValueFrom(
            this.httpService.get(
              `${requestUrl}?_type=json&solYear=${solYear}&solMonth=${
                i < 10 ? `0${i}` : i
              }&ServiceKey=${serviceKey}`,
            ),
          );
          if (!data.response) {
            throw Error(data);
          }
          if (typeof data.response.body.items !== 'string') {
            if (Array.isArray(data.response.body.items.item)) {
              data.response.body.items.item.forEach((v) => {
                if (
                  !holidayArr.includes(
                    moment(`${v.locdate}`).format('YYYY-MM-DD'),
                  )
                ) {
                  createData.push({
                    date: new Date(moment(`${v.locdate}`).format('YYYY-MM-DD')),
                    content: v.dateName,
                  });
                }
              });
            } else {
              const { locdate, dateName } = data.response.body.items.item;
              if (
                !holidayArr.includes(moment(`${locdate}`).format('YYYY-MM-DD'))
              ) {
                createData.push({
                  date: new Date(moment(`${locdate}`).format('YYYY-MM-DD')),
                  content: dateName,
                });
              }
            }
          }
        } catch (error) {
          console.log(error.message ?? `${error}`);
        }
      }
      if (createData.length) {
        try {
          await this.prisma.holiday.createMany({
            data: createData,
          });
        } catch (error) {
          console.log(error.message ?? `${error}`);
        }
      }

      console.log(`공휴일 ${createData.length}개 생성 완료 ${new Date()}`);

      cliProgress.increment({ text: 'createHoliday' });
      cliProgress.stop();
    } catch (e) {
      throw Error(e);
    }
  }
}
