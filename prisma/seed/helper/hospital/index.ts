import { PrismaClient } from '.prisma/client';
import { CliProgress } from '../cli-progress';
import { HttpService } from '@nestjs/axios';
import Redis from 'ioredis';

export interface IHospital {
  createHospital: () => void;
  createHospitalRedis: () => void;
  setHospitalSiDo: () => void;
  setHospitalTransInfo: () => void;
  setHospitalYkiho: () => void;
  setDBHospitalYkiho: () => void;
  // TODO: 치과 제거 seed 추가
  deleteHospitalByHospitalClass: () => void;
}

export class Hospital implements IHospital {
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
      // timeout: 10000000,
      connectTimeout: 90000000,
      keepAlive: 1,
    });
  }

  public async createHospital() {
    const cliProgress = new CliProgress();

    try {
      cliProgress.create();
      cliProgress.start(1);

      const hospitalCount = await this.prisma.hospital.count();
      if (hospitalCount < 1) {
        const redisKeys = await this.redis.keys('*');
        const hospitalKeys = redisKeys.filter((item) => !isNaN(+item));

        const hospitalValue = await Promise.all(
          hospitalKeys.map((key) => {
            return this.redis.hgetall(key);
          }),
        );

        await this.prisma.$transaction(
          hospitalValue.map((value) => {
            return this.prisma.hospital.create({
              data: {
                code: +value.hmcNo,
                name: value.hmcNm ?? '',
                zip: value.locPostNo ?? '',
                address: value.locAddr ?? '',
                addressDetail: '',
                longitude:
                  value.cxVl &&
                  value.cxVl.length > 0 &&
                  +value.cxVl >= -85.05112878 &&
                  +value.cxVl <= 85.05112878
                    ? +value.cxVl
                    : 0,
                latitude:
                  value.cyVl &&
                  value.cyVl.length > 0 &&
                  +value.cyVl >= -180 &&
                  +value.cyVl <= 180
                    ? +value.cyVl
                    : 0,
                phone: value.hmcTelNo ?? '',
                managerName: '',
                managerPhone: '',
              },
            });
          }),
        );
      }

      cliProgress.increment({ text: 'createHospital' });
      cliProgress.stop();
    } catch (e) {
      throw Error(e);
    }
  }

  public async createHospitalRedis() {
    const cliProgress = new CliProgress();

    try {
      cliProgress.create();
      cliProgress.start(1);

      const hospitals = await this.prisma.hospital.findMany({
        include: { clinicTypes: true },
      });

      // const mainKey = 'hospital';
      console.log(hospitals.length);

      let i = 0;

      for (const hospital of hospitals) {
        const obj = {
          code: hospital.code,
          name: hospital.name,
          address: hospital.address,
          addressDetail: hospital.addressDetail,
          phone: hospital.phone,
          longitude: hospital.longitude,
          latitude: hospital.latitude,
          isPartner: hospital.isPartner,
          zip: hospital.zip,
          siDoCd: hospital.siDoCd,
          clinicTypeId1: 0,
          clinicTypeId2: 0,
          clinicTypeId3: 0,
          clinicTypeId4: 0,
          clinicTypeId5: 0,
          clinicTypeId6: 0,
          clinicTypeId7: 0,
          clinicTypeId8: 0,
        };

        for (const item of hospital.clinicTypes) {
          switch (item.id) {
            case 1:
              obj.clinicTypeId1 = 1;
              break;
            case 2:
              obj.clinicTypeId2 = 1;
              break;
            case 3:
              obj.clinicTypeId3 = 1;
              break;
            case 4:
              obj.clinicTypeId4 = 1;
              break;
            case 5:
              obj.clinicTypeId5 = 1;
              break;
            case 6:
              obj.clinicTypeId6 = 1;
              break;
            case 7:
              obj.clinicTypeId7 = 1;
              break;
            case 8:
              obj.clinicTypeId8 = 1;
              break;
          }
        }

        await this.redis.hset(`${hospital.code}`, obj);

        await this.redis.geoadd(
          'hospital',
          obj.longitude,
          obj.latitude,
          obj.code,
        );

        console.log(i, hospital.code, obj.isPartner);
        i++;
      }

      cliProgress.increment({ text: 'createHospitalRedis' });
      cliProgress.stop();
    } catch (e) {
      throw Error(e);
    }
  }

  public async setHospitalSiDo() {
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

      for (let i = 0, len = hospitalKeys.length; i < len; i++) {
        console.log(i);
        if (hospitalValue[i].siDoCd && hospitalValue[i].siDoCd.length > 0) {
          await this.prisma.hospital.update({
            where: { code: +hospitalValue[i].code },
            data: { siDoCd: +hospitalValue[i].siDoCd },
          });
        }
      }

      console.log(hospitalKeys.length);

      cliProgress.increment({ text: 'setHospitalSiDo' });
      cliProgress.stop();
    } catch (e) {
      throw Error(e);
    }
  }

  // 교통 위치정보
  public async setHospitalTransInfo() {
    const cliProgress = new CliProgress();

    try {
      cliProgress.create();
      cliProgress.start(1);

      // const redisKeys = await this.redis.keys('*');
      // const hospitalKeys = redisKeys.filter((item) => !isNaN(+item));

      // const hospitalValue = await Promise.all(
      //   hospitalKeys.map((key) => {
      //     return this.redis.hgetall(key);
      //   }),
      // );

      // for (let i = 0, len = hospitalValue.length; i < len; i++) {
      //   const { data } = await this.httpService
      //     .get(
      //       `http://openapi1.nhis.or.kr/openapi/service/rest/HmcSpecificInfoService/getHmcTransInfoDetail?ServiceKey=${this.serviceKey}&ykiho=${hospitalValue[i].hmcNo}&_type=json`,
      //     )
      //     .toPromise();

      //   const hospTransInfo = data.response.body.item;

      //   console.log(hospTransInfo);
      // {
      //   aplyDttm: '2006-12-29T10:35:41+09:00', // 신청일시
      //   arptBusInfoInYn: 0, // 공항버스정보입력여부, O
      //   chgDttm: '2017-03-23T12:14:15+09:00', // 변경일시
      //   chgrId: 'wood00rok', // 변경ID
      //   gunmulFl: 3, // 건물층
      //   gunmulNm: '새마을금고(덕포동)', // 건물호
      //   gunmulPstInYn: 1, // 공공건물위치입력여부, O
      //   gunmulPstYn: 1, // 건물위치여부
      //   inctBusEtcInfo: '도보 1분', // 시내버스기타정보
      //   inctBusGoffJijumNm: '덕포시장', // 시내버스하차지점명
      //   inctBusInfoInYn: 1, // 시내버스정보입력여부, O
      //   inctBusRouteInfo: '15,31,33,110,160,169', // 시내버스노선정보
      //   inctBusYoyangDrt: '사상', // 시내버스요양기관방향
      //   inctBusYoyangDstc: 10, // 시내버스요양기관거리
      //   otctBusInfoInYn: 0, // 시외버스정보입력여부, O
      //   pstInfoInYn: 1, // 위치정보입력여부
      //   pubGunmulPstInYn: 0, // 공공건물위치입력여부, O
      //   pubtInfoInYn: 1, // 대중교통정보입력여부, O
      //   sbwyEtcInfo: '도보 5분', // 지하철기타정보
      //   sbwyGoffJijumNm: '덕포역 1번출구', 지하철하차지점명
      //   sbwyInfoInYn: 1, // 지하철정보입력여부, O
      //   sbwyRouteInfo: '2호선', // 지하철노선정보
      //   sbwyYoyangDrt: '사상', // 지하철요양기관방향
      //   sbwyYoyangDstc: 50, // 지하철요양기관거리
      //   vllgBusInfoInYn: 0, // 마을버스정보입력여부, O
      //   ykiho: 21513376 // 요양기관기호
      // }
      // }

      const hosps = await this.prisma.hospital.findMany({
        where: { latitude: { not: 0 }, longitude: { not: 0 } },
      });

      await this.prisma.$transaction(
        hosps.map((item) => {
          return this.prisma.hospital.update({
            where: { id: item.id },
            data: { longitude: item.latitude, latitude: item.longitude },
          });
        }),
      );

      cliProgress.increment({ text: 'setHospitalTransInfo' });
      cliProgress.stop();
    } catch (e) {
      throw Error(e);
    }
  }

  // 건평원 ykiho 연결
  public async setHospitalYkiho() {
    const cliProgress = new CliProgress();

    try {
      cliProgress.create();
      cliProgress.start(1);

      // const redisKeys = await this.redis.keys('*');
      // const hospitalKeys = redisKeys.filter((item) => !isNaN(+item));

      // const hospitalValue = await Promise.all(
      //   hospitalKeys.map((key) => {
      //     return this.redis.hgetall(key);
      //   }),
      // );
      // const { data } = await this.httpService
      //   .get(
      //     `http://apis.data.go.kr/B551182/hospInfoService1/getHospBasisList1?serviceKey=Z2i9KN2ZaQt4Aqoe9x5fyh0%2BHdEFTD%2FbMXRqPBd5orxlw1Pu2SnmUkYV4UbjFPavLeGTs4pe%2BysKh4ckk4vRWg%3D%3D&pageNo=1&numOfRows=40&_type=json`,
      //   )
      //   .toPromise();

      // console.log(data.response.body.items.item);
      // [{
      //   addr: '울산광역시 동구 대학병원로 25 울산대학교병원 (전하동)',
      //   clCd: '01',
      //   clCdNm: '상급종합',
      //   cmdcGdrCnt: 0,
      //   cmdcIntnCnt: 0,
      //   cmdcResdntCnt: 0,
      //   cmdcSdrCnt: 0,
      //   detyGdrCnt: 4,
      //   detyIntnCnt: 3,
      //   detyResdntCnt: 4,
      //   detySdrCnt: 8,
      //   drTotCnt: 369,
      //   estbDd: 19870701,
      //   hospUrl: 'http://www.uuh.ulsan.kr/main/main.asp',
      //   mdeptGdrCnt: 3,
      //   mdeptIntnCnt: 29,
      //   mdeptResdntCnt: 90,
      //   mdeptSdrCnt: 228,
      //   postNo: 44033,
      //   sgguCd: 260002,
      //   sgguCdNm: '울산동구',
      //   sidoCd: 260000,
      //   sidoCdNm: '울산',
      //   telno: '052-250-7000',
      //   XPos: 129.4289116,
      //   YPos: 35.5200702,
      //   yadmNm: '학교법인 울산공업학원 울산대학교병원',
      //   ykiho: 'JDQ4MTYyMiM4MSMkMSMkNCMkODkkMzgxMzUxIzExIyQxIyQzIyQ5OSQyNjE4MzIjNDEjJDEjJDgjJDgz'
      // }]
      for (let i = 0, len = 1897; i < len; i++) {
        const { data } = await this.httpService
          .get(
            `http://apis.data.go.kr/B551182/hospInfoService1/getHospBasisList1?serviceKey=Z2i9KN2ZaQt4Aqoe9x5fyh0%2BHdEFTD%2FbMXRqPBd5orxlw1Pu2SnmUkYV4UbjFPavLeGTs4pe%2BysKh4ckk4vRWg%3D%3D&pageNo=${
              i + 1
            }&numOfRows=40&_type=json`,
          )
          .toPromise();

        const hospInfo = data.response?.body?.items?.item;

        if (hospInfo) {
          await Promise.all(
            hospInfo.map(async (hosp) => {
              const db = await this.prisma.hospital.findFirst({
                where: { name: hosp.yadmNm, phone: `${hosp.telno}` },
              });

              if (db) {
                const obj = {
                  ykiho: hosp.ykiho,
                  clCd: hosp.clCd,
                  clCdNm: hosp.clCdNm,
                };

                if (
                  db.latitude === 0 &&
                  db.longitude === 0 &&
                  !isNaN(+hosp.XPos) &&
                  !isNaN(+hosp.YPos) &&
                  hosp.XPos !== 0 &&
                  hosp.YPos !== 0
                ) {
                  await this.prisma.hospital.update({
                    where: { id: db.id },
                    data: { latitude: +hosp.YPos, longitude: +hosp.XPos },
                  });

                  obj['latitude'] = hosp.YPos;
                  obj['longitude'] = hosp.XPos;

                  console.log(db.code);
                }

                await this.redis.hset(`${db.code}`, obj);
              }
            }),
          );
        }

        console.log(i);
      }

      cliProgress.increment({ text: 'setHospitalYkiho' });
      cliProgress.stop();
    } catch (e) {
      throw Error(e);
    }
  }

  // 건평원 ykiho 연결
  public async setDBHospitalYkiho() {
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

      const filtered = hospitalValue.filter((item) => item.ykiho);
      console.log(filtered.length);

      let i = 0;
      for (const item of filtered) {
        await this.prisma.hospital.update({
          where: { code: +item.code },
          data: {
            ykiho: item.ykiho,
          },
        });
        i++;
        console.log(i);
      }

      // const { data } = await this.httpService
      //   .get(
      //     `http://apis.data.go.kr/B551182/hospInfoService1/getHospBasisList1?serviceKey=Z2i9KN2ZaQt4Aqoe9x5fyh0%2BHdEFTD%2FbMXRqPBd5orxlw1Pu2SnmUkYV4UbjFPavLeGTs4pe%2BysKh4ckk4vRWg%3D%3D&pageNo=1&numOfRows=40&_type=json`,
      //   )
      //   .toPromise();

      // console.log(data.response.body.items.item);
      // [{
      //   addr: '울산광역시 동구 대학병원로 25 울산대학교병원 (전하동)',
      //   clCd: '01',
      //   clCdNm: '상급종합',
      //   cmdcGdrCnt: 0,
      //   cmdcIntnCnt: 0,
      //   cmdcResdntCnt: 0,
      //   cmdcSdrCnt: 0,
      //   detyGdrCnt: 4,
      //   detyIntnCnt: 3,
      //   detyResdntCnt: 4,
      //   detySdrCnt: 8,
      //   drTotCnt: 369,
      //   estbDd: 19870701,
      //   hospUrl: 'http://www.uuh.ulsan.kr/main/main.asp',
      //   mdeptGdrCnt: 3,
      //   mdeptIntnCnt: 29,
      //   mdeptResdntCnt: 90,
      //   mdeptSdrCnt: 228,
      //   postNo: 44033,
      //   sgguCd: 260002,
      //   sgguCdNm: '울산동구',
      //   sidoCd: 260000,
      //   sidoCdNm: '울산',
      //   telno: '052-250-7000',
      //   XPos: 129.4289116,
      //   YPos: 35.5200702,
      //   yadmNm: '학교법인 울산공업학원 울산대학교병원',
      //   ykiho: 'JDQ4MTYyMiM4MSMkMSMkNCMkODkkMzgxMzUxIzExIyQxIyQzIyQ5OSQyNjE4MzIjNDEjJDEjJDgjJDgz'
      // }]

      cliProgress.increment({ text: 'setDBHospitalYkiho' });
      cliProgress.stop();
    } catch (e) {
      throw Error(e);
    }
  }

  public async deleteHospitalByHospitalClass() {
    const cliProgress = new CliProgress();

    try {
      cliProgress.create();
      cliProgress.start(1);

      // 등급: 치과의원 인 병원들
      const hospitals = await this.prisma.hospital.findMany({
        where: { hospitalClassId: 51 },
      });

      const mainKey = 'hospital';

      for (let i = 0, len = hospitals.length; i < len; i++) {
        const member = `${hospitals[i].code}`;
        const siDoKey = `SI_DO=${hospitals[i].siDoCd}`;

        await Promise.all([
          this.redis.zrem(mainKey, member),
          this.redis.zrem(siDoKey, member),
        ]);

        console.log(i + 1);
      }

      console.log(hospitals.length);

      cliProgress.increment({ text: 'deleteHospitalByHospitalClass' });
      cliProgress.stop();
    } catch (error) {
      throw Error(error);
    }
  }
}
