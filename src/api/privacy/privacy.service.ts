import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';
import { PrismaService, RsaService } from 'src/services';

@Injectable()
export class privacyService {
  private readonly prisma: PrismaClient;
  constructor(
    private readonly prismaService: PrismaService,
    private readonly rsaService: RsaService,
  ) {
    this.prisma = this.prismaService.getInstance();
  }

  async postPersonalInfo(userInfo: string, agree: boolean) {
    const replacedUserInfo = userInfo.replace(/\s/g, '+');
    const decUserInfo1 = this.rsaService.rsaDecryption(replacedUserInfo);

    const decUserInfo = JSON.parse(decUserInfo1);
    const userCount = await this.prisma.reserver.count({
      where: { phone: decUserInfo.phone },
    });
    if (userCount < 1) {
      throw new NotFoundException({ message: '해당 되는 유저가 없습니다.' });
    }
    if (agree) {
      await this.prisma.reserver.update({
        where: { phone: decUserInfo.phone },
        data: { isAgree: true },
      });
    } else {
      await this.prisma.reserver.update({
        where: { phone: decUserInfo.phone },
        data: { isAgree: false },
      });
    }
  }
}
