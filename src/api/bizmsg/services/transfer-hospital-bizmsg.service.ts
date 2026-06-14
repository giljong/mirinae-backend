import { HttpService } from '@nestjs/axios';
import { BadRequestException, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { firstValueFrom } from 'rxjs';
import { TransferHospitalBizmsgArgs } from '../dto/args';

@Injectable()
export class TransferHospitalBizmsgService {
  private url: string;
  private profile: string;
  private userid: string;

  constructor(
    private readonly configService: ConfigService,
    private readonly httpService: HttpService,
  ) {
    this.url = this.configService.get('BIZMSG_API_SERVER');
    this.profile = this.configService.get('SENDER_PROFILE');
    this.userid = this.configService.get('BIZMSG_ACCOUNT_NAME');
  }

  async run({ name, hospitalName, phone }: TransferHospitalBizmsgArgs) {
    const msg = `[미리내검진]\n\n${name}님 안녕하세요.\n${hospitalName} 종합건강검진 예약 접수가 완료 되었습니다.\n\n현 시각 기준 1~2일 내로(주말,공휴일 제외)\n병원에서 안내 전화 받아 보실 수 있으며,\n안내 전화 수신 완료 후에 예약이 확정됩니다.\n\n예약 변경 및 추가 문의 시 1833-9419로\n연락주시면 안내 도와 드리겠습니다.\n미리내검진을 이용해주셔서 감사합니다.\n\n⭕고객센터 운영 시간⭕\n평일 오전 9시 30분 - 오후 6시 30분\n(휴게 시간 오후 1시 - 2시)`;
    const msgSms = `[미리내검진]\n\n${name}님 안녕하세요.\n${hospitalName} 종합건강검진 예약 접수가 완료 되었습니다.\n\n현 시각 기준 1~2일 내로(주말,공휴일 제외)\n병원에서 안내 전화 받아 보실 수 있으며,\n안내 전화 수신 완료 후에 예약이 확정됩니다.\n\n예약 변경 및 추가 문의 시 1833-9419로\n연락주시면 안내 도와 드리겠습니다.\n미리내검진을 이용해주셔서 감사합니다.\n\n고객센터 운영 시간\n평일 오전 9시 30분 - 오후 6시 30분\n(휴게 시간 오후 1시 - 2시)`;

    const { data } = await firstValueFrom(
      this.httpService.post(
        this.url,
        [
          {
            message_type: 'AT',
            phn: phone,
            profile: this.profile,
            msg,
            tmplId: 'mirinecare_2',
            msgSms,
            smsSender: '1833-9419',
            smsKind: 'L',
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

    return true;
  }
}
