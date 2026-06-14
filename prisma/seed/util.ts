import * as readline from 'readline';

import { Helper } from './helper/index';

export class Util extends Helper {
  constructor() {
    super();
  }

  public question(rl: readline.Interface, message: string): Promise<string> {
    return new Promise((resolve, reject) => {
      try {
        rl.question(`${message}`, (input) => {
          resolve(`${input}`);
        });
      } catch (e) {
        reject(e);
      }
    });
  }

  public async runHelpers(index?: number): Promise<string> {
    try {
      // 전체 실행
      if (index === undefined) {
        // await this.platformAdminRole.createPlatformAdminRole(); // 관리자 권한 생성
        // await this.platformAdmin.createPlatformAdmin();
        // await this.siDo.createSiDo();
        await this.siDo.setHospitalBySiDoToRedis();
        // await this.userInquiryCategory.createUserInquiryCategory();
        // await this.policyCategory.createPolicyCategory();
        // await this.policy.createPolicy();
        // await this.hospital.createHospital(); // 병원 생성
        await this.hospital.createHospitalRedis();
        // await this.siDo.setHospitalBySiDoToRedis();
        // await this.hospital.setHospitalSiDo();
        // await this.clinicType.createClinicType();
        // await this.clinicType.connectHospitalToClinicType();
        await this.clinicType.setClinicTypeToRedis();
        // await this.clinicType.connectHospitalToClinicType();
        // await this.clinicType.setClinicTypeToRedis();
        // await this.partnershipInquiryCategory.createPartnershipInquiryCategory();
        // await this.withdrawalCategory.createWithdrawalCategory();
        // await this.clinicDevice.createClinicDevice();
        // await this.clinicDevice.connectClinicDeviceToHospital();
        await this.bank.createBank();

        return '0';
      }

      if (isNaN(index) || index < 0 || index > 25) {
        console.log('올바른 번호를 입력하세요.');

        return '';
      }

      await this.selectHelper(index);

      return '';
    } catch (e) {
      throw Error(e);
    }
  }

  private async selectHelper(index: number) {
    try {
      switch (index) {
        case 2:
          // await this.hospital.createHospital();
          await this.hospital.createHospitalRedis();
          // await this.hospital.setHospitalSiDo();
          // await this.hospital.setHospitalTransInfo();
          // await this.hospital.setHospitalYkiho();
          // await this.hospital.setDBHospitalYkiho();
          break;
        case 3:
          await this.platformAdminRole.createPlatformAdminRole();
          break;
        case 4:
          await this.platformAdmin.createPlatformAdmin();
          break;
        case 5:
          await this.userInquiryCategory.createUserInquiryCategory();
          break;
        case 6:
          await this.policyCategory.createPolicyCategory();
          break;
        case 7:
          await this.policy.createPolicy();
          break;
        case 8:
          // await this.siDo.createSiDo();
          await this.siDo.setHospitalBySiDoToRedis();
          break;
        case 9:
          // await this.clinicType.createClinicType();
          // await this.clinicType.connectHospitalToClinicType();
          await this.clinicType.setClinicTypeToRedis();
          break;
        case 10:
          await this.partnershipInquiryCategory.createPartnershipInquiryCategory();
          break;
        case 11:
          await this.withdrawalCategory.createWithdrawalCategory();
          break;
        case 12:
          // await this.clinicDevice.createClinicDevice();
          await this.clinicDevice.connectClinicDeviceToHospital();
          break;
        case 13:
          await this.hospitalOfficeHour.createHospitalOfficeHour();
          break;
        case 14:
          // await this.hospitalClass.createHospitalClass();
          await this.hospitalClass.createHospitalClassToRedis();
          break;
        case 15:
          await this.hospital.deleteHospitalByHospitalClass();
          break;
        case 16:
          // await this.package.deletePackageToRedis();
          await this.package.createPackageToRedis();
          break;
        case 17:
          await this.checkupLargeType.createCheckupLargeType();
          break;
        case 18:
          await this.currentPackage.createCurrentPackagesToRedis();
          break;
        case 19:
          await this.policyPostion.createPolicyPosition();
          break;
        case 20:
          await this.holiday.createHoliday();
          break;
        case 21:
          await this.hospitalAdmin.updateHospitalAdmin();
          break;
        case 22:
          await this.enterpriseAdmin.updateEnterpriseAdmin();
          break;
        case 23:
          await this.counsel.updateCounselPaymentType();
          break;
        case 24:
          await this.counsel.updateCounselAddPrice();
          break;
        case 25:
          await this.bank.createBank();
          break;
      }
    } catch (e) {
      throw Error(e);
    }
  }
}
