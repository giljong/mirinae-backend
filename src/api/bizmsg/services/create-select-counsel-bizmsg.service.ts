import { HttpService } from '@nestjs/axios';
import { BadRequestException, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { firstValueFrom } from 'rxjs';
import { CreateSelectCounselBizmsgArgs } from '../dto/args';

@Injectable()
export class CreateSelectCounselBizmsgService {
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

  async run({ name, hospitalName, phone }: CreateSelectCounselBizmsgArgs) {
    const msg = `[미리내검진]\n\n${name}님 안녕하세요.\n${hospitalName} 종합건강검진 예약 신청서 접수가 완료 되었습니다.\n\n접수 순차적으로 미리내검진 고객센터에서 예약 상담 안내 전화 드릴 예정이며,\n아직 예약이 확정된 상태는 아니오니 참고해주시기 바랍니다.\n미리내검진을 이용해 주셔서 감사합니다.\n\nTel. 1833-9419\n⭕고객센터 운영 시간⭕\n평일 오전 9시 30분 - 오후 6시 30분\n(휴게 시간 오후 1시 - 2시)`;
    const msgSms = `[미리내검진]\n\n${name}님 안녕하세요.\n${hospitalName} 종합건강검진 예약 신청서 접수가 완료 되었습니다.\n\n접수 순차적으로 미리내검진 고객센터에서 예약 상담 안내 전화 드릴 예정이며,\n아직 예약이 확정된 상태는 아니오니 참고해주시기 바랍니다.\n미리내검진을 이용해 주셔서 감사합니다.\n\nTel. 1833-9419\n고객센터 운영 시간\n평일 오전 9시 30분 - 오후 6시 30분\n(휴게 시간 오후 1시 - 2시)`;

    const { data } = await firstValueFrom(
      this.httpService.post(
        this.url,
        [
          {
            message_type: 'AT',
            phn: phone,
            profile: this.profile,
            msg,
            tmplId: 'mirinecare_01',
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
