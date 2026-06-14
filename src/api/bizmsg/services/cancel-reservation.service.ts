import { HttpService } from '@nestjs/axios';
import { BadRequestException, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { firstValueFrom } from 'rxjs';
import { CancelReservationBizmsgArgs } from '../dto/args';

@Injectable()
export class CancelReservationService {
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

  async run({
    phone,
    name,
    fixedReservationDate,
    hospitalName,
    packageName,
  }: CancelReservationBizmsgArgs) {
    const msg = `안녕하세요 미리내 검진입니다.\n${name} 고객님\n${fixedReservationDate}에 ${hospitalName} ${packageName} 예약이 정상적으로 취소 되었습니다.\n이용해주셔서 감사합니다.`;

    const { data } = await firstValueFrom(
      this.httpService.post(
        this.url,
        [
          {
            message_type: 'AT',
            phn: phone,
            profile: this.profile,
            msg,
            tmplId: 'cancel001',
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
        message: '알림톡 발송에 실패했습니다.\n관리자에게 문의 바랍니다.',
      });
    }

    return true;
  }
}
