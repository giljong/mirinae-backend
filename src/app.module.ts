import { ApolloDriver, ApolloDriverConfig } from '@nestjs/apollo';
import { Module } from '@nestjs/common';
import { GraphQLModule } from '@nestjs/graphql';
import { PlatformAdminModule } from './api/platform-admin/platform-admin.module';
import { LoggingPlugin } from './common';
import { ConfigModule } from '@nestjs/config';
import { UserModule } from './api/user/user.module';
import { UserInquiryModule } from './api/user-inquiry/user-inquiry.module';
import { UserInquiryCategoryModule } from './api/user-inquiry-category/user-inquiry-category.module';
import { GqlConfigService } from './services';
import { FaqModule } from './api/faq/faq.module';
import { NoticeModule } from './api/notice/notice.module';
import { PolicyModule } from './api/policy/policy.module';
import { PolicyCategoryModule } from './api/policy-category/policy-category.module';
import { PubSubModule } from './common/modules/pub-sub/pub-sub.module';
import { PlatformAdminRoleModule } from './api/platform-admin-role/platform-admin-role.module';
import { IamportModule } from './api/iamport/iamport.module';
import { IoredisModule } from './api/ioredis/ioredis.module';
import { HospitalModule } from './api/hospital/hospital.module';
import { SiDoModule } from './api/si-do/si-do.module';
import { PartnershipInquiryModule } from './api/partnership-inquiry/partnership-inquiry.module';
import { PartnershipInquiryCategoryModule } from './api/partnership-inquiry-category/partnership-inquiry-category.module';
import { HealthInfoModule } from './api/health-info/health-info.module';
import { BannerModule } from './api/banner/banner.module';
import { WithdrawalCategoryModule } from './api/withdrawal-category/withdrawal-category.module';
import { ClinicTypeModule } from './api/clinic-type/clinic-type.module';
import { PackageModule } from './api/package/package.module';
import { ClinicDeviceModule } from './api/clinic-device/clinic-device.module';
import { CheckupMediumTypeModule } from './api/checkup-medium-type/checkup-medium-type.module';
import { CheckupSmallTypeModule } from './api/checkup-small-type/checkup-small-type.module';
import { HospitalImageModule } from './api/hospital-image/hospital-image.module';
import { HospitalScheduleModule } from './api/hospital-schedule/hospital-schedule.module';
import { CounselModule } from './api/counsel/counsel.module';
import { CounselStatusModule } from './api/counsel-status/counsel-status.module';
import { HospitalAdminModule } from './api/hospital-admin/hospital-admin.module';
import { EnterpriseModule } from './api/enterprise/enterprise.module';
import { EnterpriseCodeModule } from './api/enterprise-code/enterprise-code.module';
import { EnterpriseCounselModule } from './api/enterprise-counsel/enterprise-counsel.module';
import { ReviewModule } from './api/review/review.module';
import { StatsModule } from './api/stats/stats.module';
import { HospitalOfficeHourModule } from './api/hospital-office-hour/hospital-office-hour.module';
import { SalesModule } from './api/sales/sales.module';
import { EnterpriseAdminModule } from './api/enterprise-admin/enterprise-admin.module';
import { BizmsgModule } from './api/bizmsg/bizmsg.module';
import { ReserverModule } from './api/reserver/reserver.module';
import { FavoriteModule } from './api/favorite/favorite.module';
import { EventModule } from './api/event/event.module';
import { CheckupLargeTypeModule } from './api/checkup-large-type/checkup-large-type.module';
import { PrivacyModule } from './api/privacy/privacy.module';
import { PaymentModule } from './api/payment/payment.module';
import { PromotionModule } from './api/promotion/promotion.module';
import { NationalCheckupModule } from './api/national-checkup/national-checkup.module';
import { GiftModule } from './api/gift/gift.module';
import { CorporationModule } from './api/corporation/corporation.module';
import { GiftFileModule } from './api/gift-file/gift-file.module';
import { GiftNotificationModule } from './api/gift-notification/gift-notification.module';
import { GiftOrderModule } from './api/gift-order/gift-order.module';
import { GifticonModule } from './api/gifticon/gifticon.module';
import { BankModule } from './api/bank/bank.module';
import { AccountModule } from './api/account/account.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: process.env.NODE_ENV === 'dev' ? '.env.dev' : '.env.prod',
    }),
    GraphQLModule.forRootAsync<ApolloDriverConfig>({
      driver: ApolloDriver,
      useClass: GqlConfigService,
    }),
    PlatformAdminModule,
    UserModule,
    UserInquiryModule,
    UserInquiryCategoryModule,
    FaqModule,
    NoticeModule,
    PolicyModule,
    PolicyCategoryModule,
    PubSubModule,
    PlatformAdminRoleModule,
    IamportModule,
    IoredisModule,
    HospitalModule,
    SiDoModule,
    PartnershipInquiryModule,
    PartnershipInquiryCategoryModule,
    HealthInfoModule,
    BannerModule,
    WithdrawalCategoryModule,
    ClinicTypeModule,
    PackageModule,
    ClinicDeviceModule,
    CheckupMediumTypeModule,
    CheckupSmallTypeModule,
    HospitalImageModule,
    HospitalScheduleModule,
    CounselModule,
    CounselStatusModule,
    HospitalAdminModule,
    EnterpriseModule,
    EnterpriseCodeModule,
    EnterpriseCounselModule,
    ReviewModule,
    StatsModule,
    HospitalOfficeHourModule,
    SalesModule,
    EnterpriseAdminModule,
    BizmsgModule,
    ReserverModule,
    FavoriteModule,
    EventModule,
    CheckupLargeTypeModule,
    PrivacyModule,
    PaymentModule,
    PromotionModule,
    NationalCheckupModule,
    GiftModule,
    CorporationModule,
    GiftFileModule,
    GiftNotificationModule,
    GiftOrderModule,
    GifticonModule,
    BankModule,
    AccountModule,
  ],
  providers: [LoggingPlugin],
})
export class AppModule {}
