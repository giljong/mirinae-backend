import { BadRequestException, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Prisma, PrismaClient } from '@prisma/client';
import { PrismaService, RsaService } from 'src/services';
import { IoredisService } from '../ioredis/ioredis.service';
import * as urlParse from 'url-parse';
import * as https from 'https';
import * as urlencode from 'urlencode';
import { HttpService } from '@nestjs/axios';
import { lastValueFrom } from 'rxjs';
import { ConfirmCheckupTargetArgs } from './dto/args';

type ConfirmCheckupTargetResultType = {
  resUserNm: string;
  commBirthDate: string;
  resCheckupYear: string;
  resGeneralExam: string;
  resDentalExam: string;
  resConfirmTest: string;
  reshepatitisBTest: string;
  resPublicHealth: string;
  resCancerScreeningList: {
    resType: string;
    resCancerScreeningList: string;
    resMedicalExpenses: string;
  }[];
};

@Injectable()
export class NationalCheckupService {
  private readonly prisma: PrismaClient;

  constructor(
    private readonly prismaService: PrismaService,
    private readonly configService: ConfigService,
    private readonly rsaService: RsaService,
    private readonly ioredisService: IoredisService,
    private readonly httpService: HttpService,
  ) {
    this.prisma = this.prismaService.getInstance();
  }

  async confirmCheckupTarget({
    identity,
    loginTypeLevel,
    userName,
    phoneNo,
    telecom,
  }: ConfirmCheckupTargetArgs): Promise<boolean> {
    const url = this.configService.get<string>('CODEF_API_URL');

    // 간편인증
    const body = {
      organization: '0002',
      loginType: '5', // '0': (공동/금융)인증서 (default), '5: 간편인증,
      identity,
      loginTypeLevel, // 1:카카오톡, 2:페이코, 3:삼성패스, 4:KB모바일, 5:통신사(PASS), 6:네이버, 7:신한인증서, 8: toss
      userName,
      phoneNo,
      telecom, // "0":SKT(SKT알뜰폰), "1":KT(KT알뜰폰), "2":LG U+(LG U+알뜰폰)
    };

    const accessToken = await this.requestCodefAccessToken();

    const { data } = await lastValueFrom(
      this.httpService.post(
        `${url}/v1/kr/public/pp/nhis-list/examination`,
        body,
        {
          headers: {
            'content-type': 'application/json',
            Authorization: `Bearer ${accessToken}`,
          },
        },
      ),
    );

    const result = JSON.parse(decodeURIComponent(data));

    // {
    //   result: {
    //     result: {
    //       code: 'CF-03002',
    //       extraMessage: 'API+요청+처리가+정상+진행+중입니다.+추가+정보를+입력하세요.',
    //       message: '성공',
    //       transactionId: '64802d35ec82f7b8092757a2'
    //     },
    //     data: {
    //       jobIndex: 1,
    //       threadIndex: 1,
    //       jti: '64802d35ec82f7b8092757a2',
    //       twoWayTimestamp: 1686121782519,
    //       continue2Way: true,
    //       extraInfo: { commSimpleAuth: '' },
    //       method: 'simpleAuth'
    //     }
    //   }
    // }

    if (result?.result?.code === 'CF-03002') {
      const { jobIndex, threadIndex, jti, twoWayTimestamp } = result.data;

      return await this.confirmCheckupTarget2(
        accessToken,
        identity,
        loginTypeLevel,
        userName,
        phoneNo,
        telecom,
        jobIndex,
        threadIndex,
        jti,
        twoWayTimestamp,
      );
    } else {
      console.dir({ result }, { depth: null });

      throw new BadRequestException({
        message: result?.result?.extraMessage
          ? result?.result?.extraMessage.replaceAll('+', ' ')
          : 'API 요청에 실패했습니다.',
      });
    }
  }

  // 국가건강검진 대상여부 조회 추가 인증
  async confirmCheckupTarget2(
    accessToken,
    identity,
    loginTypeLevel,
    userName,
    phoneNo,
    telecom,
    jobIndex,
    threadIndex,
    jti,
    twoWayTimestamp,
  ): Promise<boolean> {
    const url = this.configService.get<string>('CODEF_API_URL');

    const body = {
      organization: '0002',
      loginType: '5',
      identity,
      loginTypeLevel,
      userName,
      phoneNo,
      telecom,
      simpleAuth: '1',
      is2Way: true, // 고정
      twoWayInfo: {
        jobIndex,
        threadIndex,
        jti,
        twoWayTimestamp,
      },
    };

    const { data } = await lastValueFrom(
      this.httpService.post(
        `${url}/v1/kr/public/pp/nhis-list/examination`,
        body,
        {
          headers: {
            'content-type': 'application/json',
            Authorization: `Bearer ${accessToken}`,
          },
        },
      ),
    );

    const result = JSON.parse(decodeURIComponent(data));

    console.dir({ result }, { depth: null });
    // {
    //   result: {
    //     result: {
    //       code: 'CF-00000',
    //       extraMessage: '',
    //       message: '성공',
    //       transactionId: '64802f81ec8283218ecb7fdd'
    //     },
    //     data: {
    //       resUserNm: '박종현',
    //       commBirthDate: '19910322',
    //       resCheckupYear: '2023',
    //       resGeneralExam: '대상(본인부담+없음)',
    //       resDentalExam: '대상(본인부담+없음)',
    //       resConfirmTest: '',
    //       reshepatitisBTest: '',
    //       resPublicHealth: '',
    //       resCancerScreeningList: [
    //         {
    //           resType: '위암',
    //           resCancerScreeningList: '대상아님',
    //           resMedicalExpenses: ''
    //         },
    //         {
    //           resType: '간암(상반기)',
    //           resCancerScreeningList: '대상아님',
    //           resMedicalExpenses: ''
    //         },
    //         {
    //           resType: '간암(하반기)',
    //           resCancerScreeningList: '대상아님',
    //           resMedicalExpenses: ''
    //         },
    //         {
    //           resType: '대장암',
    //           resCancerScreeningList: '대상아님',
    //           resMedicalExpenses: ''
    //         },
    //         {
    //           resType: '유방암',
    //           resCancerScreeningList: '대상아님',
    //           resMedicalExpenses: ''
    //         },
    //         {
    //           resType: '자궁경부암',
    //           resCancerScreeningList: '대상아님',
    //           resMedicalExpenses: ''
    //         },
    //         {
    //           resType: '폐암',
    //           resCancerScreeningList: '대상아님',
    //           resMedicalExpenses: ''
    //         }
    //       ]
    //     }
    //   }
    // }

    if (result?.result?.code === 'CF-00000') {
      const res: ConfirmCheckupTargetResultType = result.data;

      // TODO: 데이터 형태에 따라 가공
    } else {
      console.dir({ result }, { depth: null });

      throw new BadRequestException({
        message: result?.result?.extraMessage
          ? result?.result?.extraMessage.replaceAll('+', ' ')
          : '추가 API 요청에 실패했습니다.',
      });
    }

    return true;
  }

  // 국가건강검진결과 조회
  async seeCheckupResult(): Promise<boolean> {
    const url = this.configService.get<string>('CODEF_API_URL');

    // 간편인증
    const body = {
      organization: '0002',
      loginType: '5',
      loginTypeLevel: '7',
      userName: '박종현',
      phoneNo: '01041421835',
      identity: '19910322',
      inquiryType: '0',
      searchStartYear: '2023',
      searchEndYear: '2023',
      type: '1',
      telecom: '1',
    };

    const accessToken = await this.requestCodefAccessToken();

    const { data } = await lastValueFrom(
      this.httpService.post(
        `${url}/v1/kr/public/pp/nhis-health-checkup/result`,
        body,
        {
          headers: {
            'content-type': 'application/json',
            Authorization: `Bearer ${accessToken}`,
          },
        },
      ),
    );

    const result = JSON.parse(decodeURIComponent(data));

    console.dir({ result }, { depth: null });

    // {
    //   result: {
    //     result: {
    //       code: 'CF-03002',
    //       extraMessage: 'API+요청+처리가+정상+진행+중입니다.+추가+정보를+입력하세요.',
    //       message: '성공',
    //       transactionId: '6482928028e69fe7febc3025'
    //     },
    //     data: {
    //       jobIndex: 0,
    //       threadIndex: 0,
    //       jti: '6482928028e69fe7febc3025',
    //       twoWayTimestamp: 1686278785783,
    //       continue2Way: true,
    //       extraInfo: { commSimpleAuth: '' },
    //       method: 'simpleAuth'
    //     }
    //   }
    // }

    if (result?.result?.code === 'CF-03002') {
      const { jobIndex, threadIndex, jti, twoWayTimestamp } = result.data;

      // TODO: redis에 띄워두기: 4분 30초
    } else {
      console.dir({ result }, { depth: null });

      throw new BadRequestException({
        message: result?.result?.extraMessage
          ? result?.result?.extraMessage.replaceAll('+', ' ')
          : 'API 요청에 실패했습니다.',
      });
    }

    return true;
  }
  // 국가건강검진결과 조회
  async seeCheckupResult2(): Promise<boolean> {
    const url = this.configService.get<string>('CODEF_API_URL');

    // 간편인증
    const body = {
      organization: '0002',
      loginType: '5',
      loginTypeLevel: '7',
      userName: '박종현',
      phoneNo: '01041421835',
      identity: '19910322',
      inquiryType: '0',
      searchStartYear: '2023',
      searchEndYear: '2023',
      type: '1',
      telecom: '1',
      simpleAuth: '1',
      is2Way: true, // 고정
      twoWayInfo: {
        jobIndex: 0,
        threadIndex: 0,
        jti: '6482ba58ec82f7b809275c42',
        twoWayTimestamp: 1686289013103,
      },
    };

    const accessToken = await this.requestCodefAccessToken();

    const { data } = await lastValueFrom(
      this.httpService.post(
        `${url}/v1/kr/public/pp/nhis-health-checkup/result`,
        body,
        {
          headers: {
            'content-type': 'application/json',
            Authorization: `Bearer ${accessToken}`,
          },
        },
      ),
    );

    const result = JSON.parse(decodeURIComponent(data));

    console.dir({ result }, { depth: null });

    // CHECK: inquiryType 0: 건강검진 일반조회
    // {
    //   result: {
    //     result: {
    //       code: 'CF-00000',
    //       extraMessage: '',
    //       message: '성공',
    //       transactionId: '6482928028e69fe7febc3025'
    //     },
    //     data: {
    //       resPreviewList: [
    //         {
    //           resCheckupYear: '2022',
    //           resCheckupDate: '1228',
    //           resCheckupPlace: '',
    //           resHeight: '182.2',
    //           resWeight: '94.5',
    //           resWaist: '92.0',
    //           resBMI: '28.5',
    //           resSight: '1.2/1.2',
    //           resHearing: '정상/정상',
    //           resBloodPressure: '137/94',
    //           resUrinaryProtein: '음성',
    //           resHemoglobin: '15.4',
    //           resFastingBloodSuger: '99',
    //           resTotalCholesterol: '',
    //           resHDLCholesterol: '',
    //           resTriglyceride: '',
    //           resLDLCholesterol: '',
    //           resSerumCreatinine: '1.1',
    //           resGFR: '82',
    //           resAST: '24',
    //           resALT: '41',
    //           resyGPT: '94',
    //           resTBChestDisease: '정상',
    //           resOsteoporosis: '',
    //           resJudgement: '의심'
    //         }
    //       ],
    //       resReferenceList: [
    //         {
    //           resType: '단위',
    //           resHeight: 'Cm',
    //           resWeight: 'Kg',
    //           resWaist: 'Cm',
    //           resBMI: 'kg/m2',
    //           resSight: '',
    //           resHearing: '',
    //           resBloodPressure: 'mmHg',
    //           resUrinaryProtein: '',
    //           resHemoglobin: 'g/dL',
    //           resFastingBloodSuger: 'mg/dL',
    //           resTotalCholesterol: 'mg/dL',
    //           resHDLCholesterol: 'mg/dL',
    //           resTriglyceride: 'mg/dL',
    //           resLDLCholesterol: 'mg/dL',
    //           resSerumCreatinine: 'mg/dL',
    //           resGFR: 'mL/min',
    //           resAST: 'U/L',
    //           resALT: 'U/L',
    //           resyGPT: 'U/L',
    //           resTBChestDisease: '',
    //           resOsteoporosis: ''
    //         },
    //         {
    //           resType: '정상(A)',
    //           resHeight: '',
    //           resWeight: '',
    //           resWaist: '',
    //           resBMI: '18.5-24.9',
    //           resSight: '',
    //           resHearing: '',
    //           resBloodPressure: '120미만+이며/80미만',
    //           resUrinaryProtein: '음성',
    //           resHemoglobin: '남:+13-16.5+/+여:+12-15.5',
    //           resFastingBloodSuger: '100미만',
    //           resTotalCholesterol: '200미만',
    //           resHDLCholesterol: '60이상',
    //           resTriglyceride: '150미만',
    //           resLDLCholesterol: '130미만',
    //           resSerumCreatinine: '1.6이하',
    //           resGFR: '60이상',
    //           resAST: '40이하',
    //           resALT: '35이하',
    //           resyGPT: '남:11-63+/+여:8-35',
    //           resTBChestDisease: '정상,+비활동성',
    //           resOsteoporosis: 'T-score+-1+이상'
    //         },
    //         {
    //           resType: '정상(B)',
    //           resHeight: '',
    //           resWeight: '',
    //           resWaist: '',
    //           resBMI: '18.5미만/25~29.9',
    //           resSight: '',
    //           resHearing: '',
    //           resBloodPressure: '120-139+또는+/80-89',
    //           resUrinaryProtein: '약양성±',
    //           resHemoglobin: '남:+12-12.9+/+여:+10-11.9',
    //           resFastingBloodSuger: '100-125',
    //           resTotalCholesterol: '200-239',
    //           resHDLCholesterol: '40-59',
    //           resTriglyceride: '150-199',
    //           resLDLCholesterol: '130-139',
    //           resSerumCreatinine: '',
    //           resGFR: '',
    //           resAST: '41-50',
    //           resALT: '36-45',
    //           resyGPT: '남:64-77+/+여:36-45',
    //           resTBChestDisease: '',
    //           resOsteoporosis: '-1~-2.5+초과'
    //         },
    //         {
    //           resType: '질환의심',
    //           resHeight: '',
    //           resWeight: '',
    //           resWaist: '남+90이상+/+여+85이상',
    //           resBMI: '30이상',
    //           resSight: '',
    //           resHearing: '',
    //           resBloodPressure: '140이상+또는+/90이상',
    //           resUrinaryProtein: '양성(+1)이상',
    //           resHemoglobin: '남:12.0미만+/+여:10.0미만',
    //           resFastingBloodSuger: '126이상',
    //           resTotalCholesterol: '240이상',
    //           resHDLCholesterol: '40미만',
    //           resTriglyceride: '200이상',
    //           resLDLCholesterol: '160이상',
    //           resSerumCreatinine: '1.6초과',
    //           resGFR: '60미만',
    //           resAST: '51이상',
    //           resALT: '46이상',
    //           resyGPT: '남:78이상+/+여:46이상',
    //           resTBChestDisease: '정상+및+비활동성이외의자',
    //           resOsteoporosis: '-2.5이하'
    //         }
    //       ],
    //       resCheckupTarget: '박종현',
    //       resResultList: [
    //         {
    //           resType: '0',
    //           resCheckupType: '일반',
    //           resCheckupYear: '2022',
    //           resCheckupDate: '20221228',
    //           resOrganizationName: '차인혜내과의원',
    //           resOpinion: '',
    //           resOriGinalData: '',
    //           resQuestionInfo: '',
    //           resInfantsCheckupList: [],
    //           resInfantsDentalList: []
    //         }
    //       ]
    //     }
    //   }
    // }

    // CHECK: inquiryType 1: 건강검진 상세조회(pdf 포함)
    // {
    //   result: {
    //     result: {
    //       code: 'CF-00000',
    //       extraMessage: '',
    //       message: '성공',
    //       transactionId: '6482b66fec8283218ecb8439'
    //     },
    //     data: {
    //       resPreviewList: [],
    //       resReferenceList: [
    //         {
    //           resType: '단위',
    //           resHeight: 'Cm',
    //           resWeight: 'Kg',
    //           resWaist: 'Cm',
    //           resBMI: 'kg/m2',
    //           resSight: '',
    //           resHearing: '',
    //           resBloodPressure: 'mmHg',
    //           resUrinaryProtein: '',
    //           resHemoglobin: 'g/dL',
    //           resFastingBloodSuger: 'mg/dL',
    //           resTotalCholesterol: 'mg/dL',
    //           resHDLCholesterol: 'mg/dL',
    //           resTriglyceride: 'mg/dL',
    //           resLDLCholesterol: 'mg/dL',
    //           resSerumCreatinine: 'mg/dL',
    //           resGFR: 'mL/min',
    //           resAST: 'U/L',
    //           resALT: 'U/L',
    //           resyGPT: 'U/L',
    //           resTBChestDisease: '',
    //           resOsteoporosis: ''
    //         },
    //         {
    //           resType: '정상(A)',
    //           resHeight: '',
    //           resWeight: '',
    //           resWaist: '',
    //           resBMI: '18.5-24.9',
    //           resSight: '',
    //           resHearing: '',
    //           resBloodPressure: '120미만+이며/80미만',
    //           resUrinaryProtein: '음성',
    //           resHemoglobin: '남:+13-16.5+/+여:+12-15.5',
    //           resFastingBloodSuger: '100미만',
    //           resTotalCholesterol: '200미만',
    //           resHDLCholesterol: '60이상',
    //           resTriglyceride: '150미만',
    //           resLDLCholesterol: '130미만',
    //           resSerumCreatinine: '1.6이하',
    //           resGFR: '60이상',
    //           resAST: '40이하',
    //           resALT: '35이하',
    //           resyGPT: '남:11-63+/+여:8-35',
    //           resTBChestDisease: '정상,+비활동성',
    //           resOsteoporosis: 'T-score+-1+이상'
    //         },
    //         {
    //           resType: '정상(B)',
    //           resHeight: '',
    //           resWeight: '',
    //           resWaist: '',
    //           resBMI: '18.5미만/25~29.9',
    //           resSight: '',
    //           resHearing: '',
    //           resBloodPressure: '120-139+또는+/80-89',
    //           resUrinaryProtein: '약양성±',
    //           resHemoglobin: '남:+12-12.9+/+여:+10-11.9',
    //           resFastingBloodSuger: '100-125',
    //           resTotalCholesterol: '200-239',
    //           resHDLCholesterol: '40-59',
    //           resTriglyceride: '150-199',
    //           resLDLCholesterol: '130-139',
    //           resSerumCreatinine: '',
    //           resGFR: '',
    //           resAST: '41-50',
    //           resALT: '36-45',
    //           resyGPT: '남:64-77+/+여:36-45',
    //           resTBChestDisease: '',
    //           resOsteoporosis: '-1~-2.5+초과'
    //         },
    //         {
    //           resType: '질환의심',
    //           resHeight: '',
    //           resWeight: '',
    //           resWaist: '남+90이상+/+여+85이상',
    //           resBMI: '30이상',
    //           resSight: '',
    //           resHearing: '',
    //           resBloodPressure: '140이상+또는+/90이상',
    //           resUrinaryProtein: '양성(+1)이상',
    //           resHemoglobin: '남:12.0미만+/+여:10.0미만',
    //           resFastingBloodSuger: '126이상',
    //           resTotalCholesterol: '240이상',
    //           resHDLCholesterol: '40미만',
    //           resTriglyceride: '200이상',
    //           resLDLCholesterol: '160이상',
    //           resSerumCreatinine: '1.6초과',
    //           resGFR: '60미만',
    //           resAST: '51이상',
    //           resALT: '46이상',
    //           resyGPT: '남:78이상+/+여:46이상',
    //           resTBChestDisease: '정상+및+비활동성이외의자',
    //           resOsteoporosis: '-2.5이하'
    //         }
    //       ],
    //       resCheckupTarget: '박종현',
    //       resResultList: []
    //     }
    //   }
    // }

    // CHECK: inquiryType 2: 건강검진 문진결과(htmlData)
    // {
    //   result: {
    //     result: {
    //       code: 'CF-00000',
    //       extraMessage: '',
    //       message: '성공',
    //       transactionId: '6482b7c7ec8283218ecb843b'
    //     },
    //     data: {
    //       resPreviewList: [],
    //       resReferenceList: [
    //         {
    //           resType: '단위',
    //           resHeight: 'Cm',
    //           resWeight: 'Kg',
    //           resWaist: 'Cm',
    //           resBMI: 'kg/m2',
    //           resSight: '',
    //           resHearing: '',
    //           resBloodPressure: 'mmHg',
    //           resUrinaryProtein: '',
    //           resHemoglobin: 'g/dL',
    //           resFastingBloodSuger: 'mg/dL',
    //           resTotalCholesterol: 'mg/dL',
    //           resHDLCholesterol: 'mg/dL',
    //           resTriglyceride: 'mg/dL',
    //           resLDLCholesterol: 'mg/dL',
    //           resSerumCreatinine: 'mg/dL',
    //           resGFR: 'mL/min',
    //           resAST: 'U/L',
    //           resALT: 'U/L',
    //           resyGPT: 'U/L',
    //           resTBChestDisease: '',
    //           resOsteoporosis: ''
    //         },
    //         {
    //           resType: '정상(A)',
    //           resHeight: '',
    //           resWeight: '',
    //           resWaist: '',
    //           resBMI: '18.5-24.9',
    //           resSight: '',
    //           resHearing: '',
    //           resBloodPressure: '120미만+이며/80미만',
    //           resUrinaryProtein: '음성',
    //           resHemoglobin: '남:+13-16.5+/+여:+12-15.5',
    //           resFastingBloodSuger: '100미만',
    //           resTotalCholesterol: '200미만',
    //           resHDLCholesterol: '60이상',
    //           resTriglyceride: '150미만',
    //           resLDLCholesterol: '130미만',
    //           resSerumCreatinine: '1.6이하',
    //           resGFR: '60이상',
    //           resAST: '40이하',
    //           resALT: '35이하',
    //           resyGPT: '남:11-63+/+여:8-35',
    //           resTBChestDisease: '정상,+비활동성',
    //           resOsteoporosis: 'T-score+-1+이상'
    //         },
    //         {
    //           resType: '정상(B)',
    //           resHeight: '',
    //           resWeight: '',
    //           resWaist: '',
    //           resBMI: '18.5미만/25~29.9',
    //           resSight: '',
    //           resHearing: '',
    //           resBloodPressure: '120-139+또는+/80-89',
    //           resUrinaryProtein: '약양성±',
    //           resHemoglobin: '남:+12-12.9+/+여:+10-11.9',
    //           resFastingBloodSuger: '100-125',
    //           resTotalCholesterol: '200-239',
    //           resHDLCholesterol: '40-59',
    //           resTriglyceride: '150-199',
    //           resLDLCholesterol: '130-139',
    //           resSerumCreatinine: '',
    //           resGFR: '',
    //           resAST: '41-50',
    //           resALT: '36-45',
    //           resyGPT: '남:64-77+/+여:36-45',
    //           resTBChestDisease: '',
    //           resOsteoporosis: '-1~-2.5+초과'
    //         },
    //         {
    //           resType: '질환의심',
    //           resHeight: '',
    //           resWeight: '',
    //           resWaist: '남+90이상+/+여+85이상',
    //           resBMI: '30이상',
    //           resSight: '',
    //           resHearing: '',
    //           resBloodPressure: '140이상+또는+/90이상',
    //           resUrinaryProtein: '양성(+1)이상',
    //           resHemoglobin: '남:12.0미만+/+여:10.0미만',
    //           resFastingBloodSuger: '126이상',
    //           resTotalCholesterol: '240이상',
    //           resHDLCholesterol: '40미만',
    //           resTriglyceride: '200이상',
    //           resLDLCholesterol: '160이상',
    //           resSerumCreatinine: '1.6초과',
    //           resGFR: '60미만',
    //           resAST: '51이상',
    //           resALT: '46이상',
    //           resyGPT: '남:78이상+/+여:46이상',
    //           resTBChestDisease: '정상+및+비활동성이외의자',
    //           resOsteoporosis: '-2.5이하'
    //         }
    //       ],
    //       resCheckupTarget: '박종현',
    //       resResultList: []
    //     }
    //   }
    // }

    // CHECK: inquiryType 3: 상세조회(PDF파일포함) + 문진결과(htmlData)
    // {
    //   result: {
    //     result: {
    //       code: 'CF-00000',
    //       extraMessage: '',
    //       message: '성공',
    //       transactionId: '6482b886ec82f7b809275c40'
    //     },
    //     data: {
    //       resPreviewList: [],
    //       resReferenceList: [
    //         {
    //           resType: '단위',
    //           resHeight: 'Cm',
    //           resWeight: 'Kg',
    //           resWaist: 'Cm',
    //           resBMI: 'kg/m2',
    //           resSight: '',
    //           resHearing: '',
    //           resBloodPressure: 'mmHg',
    //           resUrinaryProtein: '',
    //           resHemoglobin: 'g/dL',
    //           resFastingBloodSuger: 'mg/dL',
    //           resTotalCholesterol: 'mg/dL',
    //           resHDLCholesterol: 'mg/dL',
    //           resTriglyceride: 'mg/dL',
    //           resLDLCholesterol: 'mg/dL',
    //           resSerumCreatinine: 'mg/dL',
    //           resGFR: 'mL/min',
    //           resAST: 'U/L',
    //           resALT: 'U/L',
    //           resyGPT: 'U/L',
    //           resTBChestDisease: '',
    //           resOsteoporosis: ''
    //         },
    //         {
    //           resType: '정상(A)',
    //           resHeight: '',
    //           resWeight: '',
    //           resWaist: '',
    //           resBMI: '18.5-24.9',
    //           resSight: '',
    //           resHearing: '',
    //           resBloodPressure: '120미만+이며/80미만',
    //           resUrinaryProtein: '음성',
    //           resHemoglobin: '남:+13-16.5+/+여:+12-15.5',
    //           resFastingBloodSuger: '100미만',
    //           resTotalCholesterol: '200미만',
    //           resHDLCholesterol: '60이상',
    //           resTriglyceride: '150미만',
    //           resLDLCholesterol: '130미만',
    //           resSerumCreatinine: '1.6이하',
    //           resGFR: '60이상',
    //           resAST: '40이하',
    //           resALT: '35이하',
    //           resyGPT: '남:11-63+/+여:8-35',
    //           resTBChestDisease: '정상,+비활동성',
    //           resOsteoporosis: 'T-score+-1+이상'
    //         },
    //         {
    //           resType: '정상(B)',
    //           resHeight: '',
    //           resWeight: '',
    //           resWaist: '',
    //           resBMI: '18.5미만/25~29.9',
    //           resSight: '',
    //           resHearing: '',
    //           resBloodPressure: '120-139+또는+/80-89',
    //           resUrinaryProtein: '약양성±',
    //           resHemoglobin: '남:+12-12.9+/+여:+10-11.9',
    //           resFastingBloodSuger: '100-125',
    //           resTotalCholesterol: '200-239',
    //           resHDLCholesterol: '40-59',
    //           resTriglyceride: '150-199',
    //           resLDLCholesterol: '130-139',
    //           resSerumCreatinine: '',
    //           resGFR: '',
    //           resAST: '41-50',
    //           resALT: '36-45',
    //           resyGPT: '남:64-77+/+여:36-45',
    //           resTBChestDisease: '',
    //           resOsteoporosis: '-1~-2.5+초과'
    //         },
    //         {
    //           resType: '질환의심',
    //           resHeight: '',
    //           resWeight: '',
    //           resWaist: '남+90이상+/+여+85이상',
    //           resBMI: '30이상',
    //           resSight: '',
    //           resHearing: '',
    //           resBloodPressure: '140이상+또는+/90이상',
    //           resUrinaryProtein: '양성(+1)이상',
    //           resHemoglobin: '남:12.0미만+/+여:10.0미만',
    //           resFastingBloodSuger: '126이상',
    //           resTotalCholesterol: '240이상',
    //           resHDLCholesterol: '40미만',
    //           resTriglyceride: '200이상',
    //           resLDLCholesterol: '160이상',
    //           resSerumCreatinine: '1.6초과',
    //           resGFR: '60미만',
    //           resAST: '51이상',
    //           resALT: '46이상',
    //           resyGPT: '남:78이상+/+여:46이상',
    //           resTBChestDisease: '정상+및+비활동성이외의자',
    //           resOsteoporosis: '-2.5이하'
    //         }
    //       ],
    //       resCheckupTarget: '박종현',
    //       resResultList: []
    //     }
    //   }
    // }

    // CHECK: inquiryType 4: 문진결과(jsonData)
    // {
    //   result: {
    //     result: {
    //       code: 'CF-00000',
    //       extraMessage: '',
    //       message: '성공',
    //       transactionId: '6482b976ec82f7b809275c41'
    //     },
    //     data: {
    //       resPreviewList: [],
    //       resReferenceList: [
    //         {
    //           resType: '단위',
    //           resHeight: 'Cm',
    //           resWeight: 'Kg',
    //           resWaist: 'Cm',
    //           resBMI: 'kg/m2',
    //           resSight: '',
    //           resHearing: '',
    //           resBloodPressure: 'mmHg',
    //           resUrinaryProtein: '',
    //           resHemoglobin: 'g/dL',
    //           resFastingBloodSuger: 'mg/dL',
    //           resTotalCholesterol: 'mg/dL',
    //           resHDLCholesterol: 'mg/dL',
    //           resTriglyceride: 'mg/dL',
    //           resLDLCholesterol: 'mg/dL',
    //           resSerumCreatinine: 'mg/dL',
    //           resGFR: 'mL/min',
    //           resAST: 'U/L',
    //           resALT: 'U/L',
    //           resyGPT: 'U/L',
    //           resTBChestDisease: '',
    //           resOsteoporosis: ''
    //         },
    //         {
    //           resType: '정상(A)',
    //           resHeight: '',
    //           resWeight: '',
    //           resWaist: '',
    //           resBMI: '18.5-24.9',
    //           resSight: '',
    //           resHearing: '',
    //           resBloodPressure: '120미만+이며/80미만',
    //           resUrinaryProtein: '음성',
    //           resHemoglobin: '남:+13-16.5+/+여:+12-15.5',
    //           resFastingBloodSuger: '100미만',
    //           resTotalCholesterol: '200미만',
    //           resHDLCholesterol: '60이상',
    //           resTriglyceride: '150미만',
    //           resLDLCholesterol: '130미만',
    //           resSerumCreatinine: '1.6이하',
    //           resGFR: '60이상',
    //           resAST: '40이하',
    //           resALT: '35이하',
    //           resyGPT: '남:11-63+/+여:8-35',
    //           resTBChestDisease: '정상,+비활동성',
    //           resOsteoporosis: 'T-score+-1+이상'
    //         },
    //         {
    //           resType: '정상(B)',
    //           resHeight: '',
    //           resWeight: '',
    //           resWaist: '',
    //           resBMI: '18.5미만/25~29.9',
    //           resSight: '',
    //           resHearing: '',
    //           resBloodPressure: '120-139+또는+/80-89',
    //           resUrinaryProtein: '약양성±',
    //           resHemoglobin: '남:+12-12.9+/+여:+10-11.9',
    //           resFastingBloodSuger: '100-125',
    //           resTotalCholesterol: '200-239',
    //           resHDLCholesterol: '40-59',
    //           resTriglyceride: '150-199',
    //           resLDLCholesterol: '130-139',
    //           resSerumCreatinine: '',
    //           resGFR: '',
    //           resAST: '41-50',
    //           resALT: '36-45',
    //           resyGPT: '남:64-77+/+여:36-45',
    //           resTBChestDisease: '',
    //           resOsteoporosis: '-1~-2.5+초과'
    //         },
    //         {
    //           resType: '질환의심',
    //           resHeight: '',
    //           resWeight: '',
    //           resWaist: '남+90이상+/+여+85이상',
    //           resBMI: '30이상',
    //           resSight: '',
    //           resHearing: '',
    //           resBloodPressure: '140이상+또는+/90이상',
    //           resUrinaryProtein: '양성(+1)이상',
    //           resHemoglobin: '남:12.0미만+/+여:10.0미만',
    //           resFastingBloodSuger: '126이상',
    //           resTotalCholesterol: '240이상',
    //           resHDLCholesterol: '40미만',
    //           resTriglyceride: '200이상',
    //           resLDLCholesterol: '160이상',
    //           resSerumCreatinine: '1.6초과',
    //           resGFR: '60미만',
    //           resAST: '51이상',
    //           resALT: '46이상',
    //           resyGPT: '남:78이상+/+여:46이상',
    //           resTBChestDisease: '정상+및+비활동성이외의자',
    //           resOsteoporosis: '-2.5이하'
    //         }
    //       ],
    //       resCheckupTarget: '박종현',
    //       resResultList: []
    //     }
    //   }
    // }

    // CHECK: inquiryType 5: 상세조회(PDF파일포함) + 문진결과(jsonData)
    // {
    //   result: {
    //     result: {
    //       code: 'CF-00000',
    //       extraMessage: '',
    //       message: '성공',
    //       transactionId: '6482b9fb28e69fe7febc30ae'
    //     },
    //     data: {
    //       resPreviewList: [],
    //       resReferenceList: [
    //         {
    //           resType: '단위',
    //           resHeight: 'Cm',
    //           resWeight: 'Kg',
    //           resWaist: 'Cm',
    //           resBMI: 'kg/m2',
    //           resSight: '',
    //           resHearing: '',
    //           resBloodPressure: 'mmHg',
    //           resUrinaryProtein: '',
    //           resHemoglobin: 'g/dL',
    //           resFastingBloodSuger: 'mg/dL',
    //           resTotalCholesterol: 'mg/dL',
    //           resHDLCholesterol: 'mg/dL',
    //           resTriglyceride: 'mg/dL',
    //           resLDLCholesterol: 'mg/dL',
    //           resSerumCreatinine: 'mg/dL',
    //           resGFR: 'mL/min',
    //           resAST: 'U/L',
    //           resALT: 'U/L',
    //           resyGPT: 'U/L',
    //           resTBChestDisease: '',
    //           resOsteoporosis: ''
    //         },
    //         {
    //           resType: '정상(A)',
    //           resHeight: '',
    //           resWeight: '',
    //           resWaist: '',
    //           resBMI: '18.5-24.9',
    //           resSight: '',
    //           resHearing: '',
    //           resBloodPressure: '120미만+이며/80미만',
    //           resUrinaryProtein: '음성',
    //           resHemoglobin: '남:+13-16.5+/+여:+12-15.5',
    //           resFastingBloodSuger: '100미만',
    //           resTotalCholesterol: '200미만',
    //           resHDLCholesterol: '60이상',
    //           resTriglyceride: '150미만',
    //           resLDLCholesterol: '130미만',
    //           resSerumCreatinine: '1.6이하',
    //           resGFR: '60이상',
    //           resAST: '40이하',
    //           resALT: '35이하',
    //           resyGPT: '남:11-63+/+여:8-35',
    //           resTBChestDisease: '정상,+비활동성',
    //           resOsteoporosis: 'T-score+-1+이상'
    //         },
    //         {
    //           resType: '정상(B)',
    //           resHeight: '',
    //           resWeight: '',
    //           resWaist: '',
    //           resBMI: '18.5미만/25~29.9',
    //           resSight: '',
    //           resHearing: '',
    //           resBloodPressure: '120-139+또는+/80-89',
    //           resUrinaryProtein: '약양성±',
    //           resHemoglobin: '남:+12-12.9+/+여:+10-11.9',
    //           resFastingBloodSuger: '100-125',
    //           resTotalCholesterol: '200-239',
    //           resHDLCholesterol: '40-59',
    //           resTriglyceride: '150-199',
    //           resLDLCholesterol: '130-139',
    //           resSerumCreatinine: '',
    //           resGFR: '',
    //           resAST: '41-50',
    //           resALT: '36-45',
    //           resyGPT: '남:64-77+/+여:36-45',
    //           resTBChestDisease: '',
    //           resOsteoporosis: '-1~-2.5+초과'
    //         },
    //         {
    //           resType: '질환의심',
    //           resHeight: '',
    //           resWeight: '',
    //           resWaist: '남+90이상+/+여+85이상',
    //           resBMI: '30이상',
    //           resSight: '',
    //           resHearing: '',
    //           resBloodPressure: '140이상+또는+/90이상',
    //           resUrinaryProtein: '양성(+1)이상',
    //           resHemoglobin: '남:12.0미만+/+여:10.0미만',
    //           resFastingBloodSuger: '126이상',
    //           resTotalCholesterol: '240이상',
    //           resHDLCholesterol: '40미만',
    //           resTriglyceride: '200이상',
    //           resLDLCholesterol: '160이상',
    //           resSerumCreatinine: '1.6초과',
    //           resGFR: '60미만',
    //           resAST: '51이상',
    //           resALT: '46이상',
    //           resyGPT: '남:78이상+/+여:46이상',
    //           resTBChestDisease: '정상+및+비활동성이외의자',
    //           resOsteoporosis: '-2.5이하'
    //         }
    //       ],
    //       resCheckupTarget: '박종현',
    //       resResultList: []
    //     }
    //   }
    // }

    return true;
  }

  // codef access token 발급 요청
  async requestCodefAccessToken(): Promise<string> {
    const key = 'CODEF_ACCESS_TOKEN';

    const codefAccessToken = await this.ioredisService.get(key);

    if (codefAccessToken) {
      return codefAccessToken;
    } else {
      const url = 'https://oauth.codef.io/oauth/token';
      const clientId = this.configService.get('CODEF_CLIENT_ID');
      const clientSecret = this.configService.get('CODEF_CLIENT_SECRET');

      const authHeader = Buffer.from(`${clientId}:${clientSecret}`).toString(
        'base64',
      );

      return new Promise((resolve, reject) => {
        try {
          const uri = urlParse(url);

          const request = https.request(
            {
              hostname: uri.hostname,
              path: uri.pathname,
              port: uri.port,
              method: 'POST',
              headers: {
                Acceppt: 'application/json',
                'Content-Type': 'application/x-www-form-urlencoded',
                Authorization: 'Basic ' + authHeader,
              },
            },
            (response) => {
              let body = null;
              response.setEncoding('utf8');
              response.on('data', (data) => {
                body = urlencode.decode(data);
              });

              response.on('end', () => {
                const { access_token } = JSON.parse(body);
                if (!access_token) {
                  return reject('데이터가 존재하지 않습니다.');
                }

                this.ioredisService.set(key, access_token, 60 * 60 * 24 * 7);

                resolve(access_token);
              });

              response.on('error', (e) => {
                reject(e);
              });
            },
          );

          request.write('grant_type=client_credentials&scope=read');
          request.end();
        } catch (e) {
          console.log({ e });
          reject(e);
        }
      });
    }
  }
}
