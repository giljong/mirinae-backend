import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaClient } from '@prisma/client';
import { PrismaService } from 'src/services';
import { IamportService } from '../iamport/iamport.service';
import { NationalCheckupService } from '../national-checkup/national-checkup.service';
import {
  CreateAccountByUserArgs,
  DeleteAccountByUserArgs,
  UpdateAccountByUserArgs,
} from './dto/args';
import { lastValueFrom } from 'rxjs';
import { HttpService } from '@nestjs/axios';

@Injectable()
export class AccountService {
  private readonly prisma: PrismaClient;

  constructor(
    private readonly prismaService: PrismaService,
    private readonly httpService: HttpService,
    private readonly nationalCheckupService: NationalCheckupService,
  ) {
    this.prisma = this.prismaService.getInstance();
  }

  // 계좌 조회
  async seeAccountByUser(userId: string) {
    const account = await this.prisma.account.findFirst({
      where: { userId, isDelete: false },
      include: { bank: true },
      take: -1,
    });

    return account ?? null;
  }

  // 계좌 등록
  async createAccountByUser(
    { accountNumber, birth, bankCode }: CreateAccountByUserArgs,
    userId: string,
  ): Promise<boolean> {
    const [bank, personalInfo] = await Promise.all([
      this.prisma.bank
        .findUniqueOrThrow({
          where: { code: bankCode },
        })
        .catch(() => {
          throw new NotFoundException({
            message: '존재하지 않는 은행 입니다.',
          });
        }),
      this.prisma.personalInfo
        .findFirstOrThrow({ where: { user: { id: userId } } })
        .catch(() => {
          throw new BadRequestException({
            message: '사용자 정보가 존재하지 않습니다.',
          });
        }),
    ]);

    const accountHolder = await this.validateAccountHolder(
      accountNumber,
      birth,
      bankCode,
    );

    const userBirth = personalInfo.birth
      .split('-')
      .reduce((a, c) => (a += c))
      .slice(2);

    if (accountHolder !== personalInfo.name || birth !== userBirth) {
      throw new BadRequestException({
        message: '본인 인증 정보와 일치하지 않습니다.',
      });
    }

    // 계좌 생성
    await this.prisma.account.create({
      data: {
        accountHolder,
        accountNumber,
        userId,
        bankId: bank.id,
      },
    });

    return true;
  }

  // 계좌 수정
  async updateAccountByUser(
    { id, accountNumber, birth, bankCode }: UpdateAccountByUserArgs,
    userId: string,
  ): Promise<boolean> {
    const [bank, personalInfo, account] = await Promise.all([
      this.prisma.bank
        .findUniqueOrThrow({
          where: { code: bankCode },
        })
        .catch(() => {
          throw new NotFoundException({
            message: '존재하지 않는 은행 입니다.',
          });
        }),
      this.prisma.personalInfo
        .findFirstOrThrow({ where: { user: { id: userId } } })
        .catch(() => {
          throw new BadRequestException({
            message: '사용자 정보가 존재하지 않습니다.',
          });
        }),
      this.prisma.account
        .findFirstOrThrow({
          where: { id, isDelete: false, userId },
          include: { bank: true },
        })
        .catch(() => {
          throw new NotFoundException({
            message: '존재하지 않는 계좌 입니다.',
          });
        }),
      ,
    ]);

    if (
      account.accountNumber === accountNumber &&
      bankCode === account.bank.code
    ) {
      throw new BadRequestException({
        message: '이미 등록되어 있는 계좌 정보입니다.',
      });
    }

    const accountHolder = await this.validateAccountHolder(
      accountNumber,
      birth,
      bankCode,
    );

    const userBirth = personalInfo.birth
      .split('-')
      .reduce((a, c) => (a += c))
      .slice(2);

    if (accountHolder !== personalInfo.name || birth !== userBirth) {
      throw new BadRequestException({
        message: '본인 인증 정보와 일치하지 않습니다.',
      });
    }

    // 계좌 수정
    await this.prisma.account.update({
      where: { id },
      data: {
        accountHolder,
        accountNumber,
        bankId: bank.id,
      },
    });

    return true;
  }

  // 계좌 삭제
  async deleteAccountByUser(
    { id }: DeleteAccountByUserArgs,
    userId: string,
  ): Promise<boolean> {
    await this.prisma.account
      .findFirstOrThrow({
        where: { id, isDelete: false, userId },
      })
      .catch(() => {
        throw new NotFoundException({
          message: '존재하지 않는 계좌 입니다.',
        });
      });

    // 계좌 삭제
    await this.prisma.account.update({
      where: { id },
      data: {
        isDelete: true,
      },
    });

    return true;
  }

  private async validateAccountHolder(
    accountNumber: string,
    birth: string,
    bankCode: string,
  ): Promise<string> {
    const accessToken =
      await this.nationalCheckupService.requestCodefAccessToken();

    const accountNameBody = {
      organization: bankCode,
      account: accountNumber,
      identity: birth,
    };

    const { data } = await lastValueFrom(
      this.httpService.post(
        `${process.env.CODEF_API_URL}/v1/kr/bank/a/account/holder-authentication`,
        accountNameBody,
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        },
      ),
    );

    const result = JSON.parse(decodeURIComponent(data));

    if (result?.result?.code === 'CF-00000') {
      if (!result?.data?.name) {
        throw new BadRequestException({
          message:
            '데이터가 존재하지 않습니다.\n계좌번호와 생년월일을 확인해 주세요.',
        });
      }

      const accountHolder = result.data.name;

      return accountHolder;
    } else {
      const response: {
        code: string;
        extraMessage: string;
        message: string;
        transcationId: string;
      } = result.result;

      console.log('예금주명 인증 실패: ');
      console.log({ response });

      throw new BadRequestException({
        message: '예금주명 인증에 실패했습니다.',
      });
    }
  }
}
