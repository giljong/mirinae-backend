import { PrismaClient } from '@prisma/client';
import { HttpService } from '@nestjs/axios';

import { Hospital, IHospital } from './hospital';
import { PlatformAdminRole, IPlatformAdminRole } from './platform-admin-role';
import { PlatformAdmin, IPlatformAdmin } from './platform-admin';
import {
  IUserInquiryCategory,
  UserInquiryCategory,
} from './user-inquiry-category';
import { IPolicyCategory, PolicyCategory } from './policy-category';
import { IPolicy, Policy } from './policy';
import { ISiDo, SiDo } from './si-do';
import { ClinicType, IClinicType } from './clinic-type';
import {
  IPartnershipInquiryCategory,
  PartnershipInquiryCategory,
} from './partnership-inquiry-category';
import { IWithdrawalCategory, WithdrawalCategory } from './withdrawal-category';
import { ClinicDevice, IClinicDevice } from './clinic-device';
import {
  HospitalOfficeHour,
  IHospitalOfficeHour,
} from './hospital-office-hour';
import { HospitalClass, IHospitalClass } from './hospital-class';
import { IPackage, Package } from './package';
import { CheckupLargeType, ICheckupLargeType } from './checkup-large-type';
import { CurrentPackage, ICurrentPackage } from './current-package';
import { IPolicyPosition, PolicyPosition } from './policy-position';
import { Holiday, IHoliday } from './holiday';
import { HospitalAdmin, IHospitalAdmin } from './hospital-admin';
import { EnterpriseAdmin, IEnterpriseAdmin } from './enterprise-admin';
import { Counsel, ICounsel } from './counsel';
import { Bank, IBank } from './bank';

export class Helper {
  prisma: PrismaClient;
  httpService: HttpService;
  hospital: IHospital;
  platformAdminRole: IPlatformAdminRole;
  platformAdmin: IPlatformAdmin;
  userInquiryCategory: IUserInquiryCategory;
  policyCategory: IPolicyCategory;
  policy: IPolicy;
  siDo: ISiDo;
  clinicType: IClinicType;
  partnershipInquiryCategory: IPartnershipInquiryCategory;
  withdrawalCategory: IWithdrawalCategory;
  clinicDevice: IClinicDevice;
  hospitalOfficeHour: IHospitalOfficeHour;
  hospitalClass: IHospitalClass;
  package: IPackage;
  checkupLargeType: ICheckupLargeType;
  currentPackage: ICurrentPackage;
  policyPostion: IPolicyPosition;
  holiday: IHoliday;
  hospitalAdmin: IHospitalAdmin;
  enterpriseAdmin: IEnterpriseAdmin;
  counsel: ICounsel;
  bank: IBank;

  constructor() {
    this.prisma = new PrismaClient();
    this.httpService = new HttpService();
    this.checkupLargeType = new CheckupLargeType();
    this.hospital = new Hospital();
    this.platformAdminRole = new PlatformAdminRole();
    this.platformAdmin = new PlatformAdmin();
    this.userInquiryCategory = new UserInquiryCategory();
    this.policyCategory = new PolicyCategory();
    this.policy = new Policy();
    this.siDo = new SiDo();
    this.clinicType = new ClinicType();
    this.partnershipInquiryCategory = new PartnershipInquiryCategory();
    this.withdrawalCategory = new WithdrawalCategory();
    this.clinicDevice = new ClinicDevice();
    this.hospitalOfficeHour = new HospitalOfficeHour();
    this.hospitalClass = new HospitalClass();
    this.package = new Package();
    this.currentPackage = new CurrentPackage();
    this.policyPostion = new PolicyPosition();
    this.holiday = new Holiday();
    this.hospitalAdmin = new HospitalAdmin();
    this.enterpriseAdmin = new EnterpriseAdmin();
    this.counsel = new Counsel();
    this.bank = new Bank();
  }
}
