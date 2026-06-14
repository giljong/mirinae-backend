import { HttpService } from '@nestjs/axios';
import { BadRequestException, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { RsaService } from 'src/services';
import { TransferPrivacyBizmsgArgs } from '../dto/args';
import { firstValueFrom } from 'rxjs';

@Injectable()
export class TransferPrivacyBizmsgService {
  private url: string;
  private profile: string;
  private userid: string;

  constructor(
    private readonly configService: ConfigService,
    private readonly httpService: HttpService,
    private readonly rsaService: RsaService,
  ) {
    this.url = this.configService.get('BIZMSG_API_SERVER');
    this.profile = this.configService.get('SENDER_PROFILE');
    this.userid = this.configService.get('BIZMSG_ACCOUNT_NAME');
  }

  async run({ name, phone }: TransferPrivacyBizmsgArgs) {
    const userInfo = JSON.stringify({
      name,
      phone,
    });

    const encUserInfo = this.rsaService.rsaEncryptionWithPublicKey(
      this.configService.get<string>('RSA_PUBLIC_KEY').replace(/\\n/g, '\n'),
      userInfo,
    );
    const msg = `[미리내검진]\n\n안녕하세요,\n건강검진 토탈 예약 서비스 미리내검진입니다.\n\n${name}님께서 신청하신 비회원 건강검진 예약을 위하여 건강검진 예약에 필요한 개인정보 수집 및 이용 동의하여 주시기 바랍니다.\n\n이 메시지가 본인의 의도와 관계없이 수신되었다면 거절하여 주시기 바랍니다.\n24시간 미동의 시 자동 거절됩니다.`;
    const msgSms = `[미리내검진]\n\n안녕하세요,\n건강검진 토탈 예약 서비스 미리내검진입니다.\n\n${name}님께서 신청하신 비회원 건강검진 예약을 위하여 건강검진 예약에 필요한 개인정보 수집 및 이용 동의하여 주시기 바랍니다.\n\n이 메시지가 본인의 의도와 관계없이 수신되었다면 거절하여 주시기 바랍니다.\n24시간 미동의 시 자동 거절됩니다.\nurl: https://www.mirinecare.com/privacy?info=${encUserInfo}`;

    const { data } = await firstValueFrom(
      this.httpService.post(
        this.url,
        [
          {
            message_type: 'AT',
            phn: phone,
            profile: this.profile,
            msg,
            tmplId: 'privacy01',
            msgSms,
            smsSender: '1833-9419',
            smsKind: 'L',
            button1: {
              name: '동의 / 거절',
              type: 'WL',
              url_pc: `https://www.mirinecare.com/privacy?info=${encUserInfo}`,
              url_mobile: `https://www.mirinecare.com/privacy?info=${encUserInfo}`,
            },
          },
        ],
        {
          headers: {
            userid: this.userid,
            'content-type': 'application/json',
          },
        },
      ),
    );
    if (data[0].code === 'fail') {
      console.dir(data, { depth: null });

      throw new BadRequestException({
        message: '알림톡 발송에 실패했습니다.',
      });
    }

    return encUserInfo;
  }
}
