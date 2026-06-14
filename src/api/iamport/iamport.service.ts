import { HttpService } from '@nestjs/axios';
import { BadRequestException, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { lastValueFrom, map } from 'rxjs';
import { IoredisService } from '../ioredis/ioredis.service';

@Injectable()
export class IamportService {
  constructor(
    private readonly httpService: HttpService,
    private readonly configService: ConfigService,
    private readonly ioredisService: IoredisService,
  ) {}

  // impUid로 인증정보 조회 및 만19세 유효성 검사
  async getAdultAuthInfoByImpUid(impUid: string) {
    const authInfo = await this.getAuthInfoByImpUid(impUid);

    const birthday = new Date(authInfo.birthday);
    const age = this.getWesternAge(birthday);
    if (age < 19) {
      throw new BadRequestException({
        message: '만 19세 미만은 이용할 수 없습니다.',
      });
    }

    return authInfo;
  }

  // impUid로 인증정보 가져오기
  async getAuthInfoByImpUid(impUid: string) {
    if (impUid.length < 1) {
      throw new BadRequestException({
        message: 'impUid가 존재하지 않습니다.',
      });
    }

    const {
      response: { access_token },
    } = await lastValueFrom(
      this.httpService
        .post(
          'https://api.iamport.kr/users/getToken',
          {
            imp_key: this.configService.get('IMP_KEY'),
            imp_secret: this.configService.get('IMP_SECRET'),
          },
          {
            headers: { 'Content-Type': 'application/json' },
          },
        )
        .pipe(map((response) => response.data)),
    );

    const { certified, uniqueKey, phone, name, gender, birthday } =
      await lastValueFrom(
        this.httpService
          .get(`https://api.iamport.kr/certifications/${impUid}`, {
            headers: {
              Authorization: access_token,
            },
          })
          .pipe(map((response) => response.data)),
      )
        .then(({ response }) => {
          const certified: boolean = response.certified;
          const uniqueKey: string = response.unique_key;
          const phone: string = response.phone;
          const name: string = response.name;
          const gender: string = response.gender;
          const birthday: string = response.birthday;

          return { certified, uniqueKey, phone, name, gender, birthday };
        })
        .catch(() => {
          return {
            certified: false,
            uniqueKey: '',
            phone: '',
            name: '',
            gender: '',
            birthday: '',
          };
        });

    return { certified, uniqueKey, phone, name, gender, birthday } as const;
  }

  // iamport token 발급
  async getImpAccessToken(): Promise<string> {
    const key = 'IAMPORT_ACCESS_KEY';

    const redisValue = await this.ioredisService.get(key);

    if (redisValue) {
      return redisValue;
    } else {
      const {
        response: { access_token },
      } = await lastValueFrom(
        this.httpService
          .post(
            'https://api.iamport.kr/users/getToken',
            {
              imp_key: this.configService.get('IMP_KEY'),
              imp_secret: this.configService.get('IMP_SECRET'),
            },
            {
              headers: { 'Content-Type': 'application/json' },
            },
          )
          .pipe(map((response) => response.data)),
      );

      await this.ioredisService.set(key, access_token, 604800); // 1주일

      return access_token;
    }
  }

  // impUid로 결제 정보 가져오기
  async getPaymentInfoByImpUid(impUid: string) {
    if (impUid.length < 1) {
      throw new BadRequestException({
        message: 'impUid가 존재하지 않습니다.',
      });
    }

    const access_token = await this.getImpAccessToken();

    const { amount, status, customerUid, merchantUid, cardNumber, failReason } =
      await lastValueFrom(
        this.httpService
          .get(`https://api.iamport.kr/payments/${impUid}`, {
            headers: {
              Authorization: access_token,
            },
          })
          .pipe(map((response) => response.data)),
      )
        .then(({ response }) => {
          const amount: number = response.amount;
          const status: string = response.status;
          const customerUid: string = response.customer_uid;
          const merchantUid: string = response.merchant_uid;
          const cardNumber: string =
            response.pg_provider && response.pg_provider === 'kakaopay'
              ? '카카오페이'
              : response.card_number;
          const failReason: string = response.fail_reason;

          return {
            amount,
            status,
            customerUid,
            merchantUid,
            cardNumber,
            failReason,
          };
        })
        .catch(() => {
          return {
            amount: 0,
            status: '',
            customerUid: '',
            merchantUid: '',
            cardNumber: '',
            failReason: '',
          };
        });

    return {
      amount,
      status,
      customerUid,
      merchantUid,
      cardNumber,
      failReason,
    } as const;
  }

  // impUid로 결제 취소
  async cancelPaymentByImpUid(impUid: string, amount: number, reason: string) {
    if (impUid.length < 1) {
      throw new BadRequestException({
        message: 'impUid가 존재하지 않습니다.',
      });
    }

    const access_token = await this.getImpAccessToken();

    const body = {
      imp_uid: impUid,
      amount,
      reason,
    };

    console.log({ body });

    const { data } = await lastValueFrom(
      this.httpService.post(`https://api.iamport.kr/payments/cancel`, body, {
        headers: {
          Authorization: access_token,
        },
      }),
    );

    if (!data || data.code !== 0) {
      throw new BadRequestException({
        message: data?.message ?? '취소 요청에 실패했습니다.',
      });
    }

    return true;
  }

  private getWesternAge(birthday: Date) {
    const today = new Date();
    const thisYear = today.getFullYear();
    const birthYear = birthday.getFullYear();
    let yearAge = thisYear - birthYear;
    const thisBirth = birthday.setFullYear(thisYear);

    if (today.getTime() < thisBirth) {
      yearAge--;
    }

    return yearAge;
  }
}
