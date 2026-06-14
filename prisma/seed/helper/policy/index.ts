import { PrismaClient } from '.prisma/client';
import {
  marketing,
  privatePolicy,
  servicePolicy,
  sensitive,
} from '../../temp/policy/policy';
import { CliProgress } from '../cli-progress';

export interface IPolicy {
  createPolicy: () => void;
}

export class Policy implements IPolicy {
  prisma: PrismaClient;

  constructor() {
    this.prisma = new PrismaClient();
  }

  public async createPolicy() {
    const cliProgress = new CliProgress();

    try {
      cliProgress.create();
      cliProgress.start(1);

      await this.prisma.$connect();

      await this.prisma.$transaction(async (client) => {
        const agreement = await client.policyCategory.findFirst({
          where: { name: '서비스 이용약관' },
          select: { id: true, policies: true },
        });
        if (agreement && agreement.policies.length < 1) {
          await client.policy.create({
            data: {
              policyCategory: { connect: { id: agreement.id } },
              content: servicePolicy,
            },
          });
        } else {
          console.log('서비스 이용약관 이미 존재함');
        }

        const agreement2 = await client.policyCategory.findFirst({
          where: { name: '이용약관(필수)' },
          select: { id: true, policies: true },
        });
        if (agreement2 && agreement2.policies.length < 1) {
          await client.policy.create({
            data: {
              policyCategory: { connect: { id: agreement2.id } },
              content: servicePolicy,
            },
          });
        } else {
          console.log('이용약관(필수) 이미 존재함');
        }

        const personalInfo = await client.policyCategory.findFirst({
          where: { name: '개인정보 처리방침' },
          select: { id: true, policies: true },
        });
        if (personalInfo && personalInfo.policies.length < 1) {
          await client.policy.create({
            data: {
              policyCategory: { connect: { id: personalInfo.id } },
              content: privatePolicy,
            },
          });
        } else {
          console.log('개인정보 처리방침 이미 존재함');
        }

        const personalInfo2 = await client.policyCategory.findFirst({
          where: { name: '개인정보수집이용(필수)' },
          select: { id: true, policies: true },
        });
        if (personalInfo2 && personalInfo2.policies.length < 1) {
          await client.policy.create({
            data: {
              policyCategory: { connect: { id: personalInfo2.id } },
              content: privatePolicy,
            },
          });
        } else {
          console.log('개인정보수집이용(필수) 이미 존재함');
        }

        const findFirstMarketing = await client.policyCategory.findFirst({
          where: { name: '마케팅 알림 수신 동의(선택)' },
          select: { id: true, policies: true },
        });
        if (findFirstMarketing && findFirstMarketing.policies.length < 1) {
          await client.policy.create({
            data: {
              policyCategory: { connect: { id: findFirstMarketing.id } },
              content: marketing,
            },
          });
        } else {
          console.log('마케팅 알림 수신 동의(선택) 이미 존재함');
        }

        const findFirstSensitive = await client.policyCategory.findFirst({
          where: { name: '민감 정보 수집 및 제3자 제공 동의' },
          select: { id: true, policies: true },
        });
        if (findFirstSensitive && findFirstSensitive.policies.length < 1) {
          await client.policy.create({
            data: {
              policyCategory: { connect: { id: findFirstSensitive.id } },
              content: sensitive,
            },
          });
        } else {
          console.log('민감 정보 수집 및 제3자 제공 동의) 이미 존재함');
        }
      });

      cliProgress.increment({ text: 'createPolicy' });
      cliProgress.stop();
    } catch (e) {
      throw Error(e);
    }
  }
}
