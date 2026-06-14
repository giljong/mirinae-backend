import { HttpService } from '@nestjs/axios';
import { BadRequestException, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { firstValueFrom } from 'rxjs';
import { FixReservationBizmsgArgs } from '../dto/args';

@Injectable()
export class FixReservationBizmsgService {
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
  }: FixReservationBizmsgArgs) {
    const msg = `안녕하세요 미리내 검진입니다.\n${name} 고객님\n${fixedReservationDate}에 ${hospitalName} ${packageName} 예약이 완료되었습니다.\n검사 시작 30분전까지 도착해주시기 바랍니다.\n일정의 변경이 있는 경우에는 반드시 미리내 검진으로 연락을 부탁드립니다.\n미리내 검진의 상담시간은 평일 오전 9시~18시까지 이며, 대표번호는 02-1833-9419 입니다.\n감사합니다.`;

    const { data } = await firstValueFrom(
      this.httpService.post(
        this.url,
        [
          {
            message_type: 'AT',
            phn: phone,
            profile: this.profile,
            msg,
            tmplId: 'buy001',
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
