import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtModule } from '@nestjs/jwt';
import {
  FileService,
  PasswordService,
  PrismaService,
  RsaService,
} from 'src/services';
import { UserResolver } from './user.resolver';
import { UserService } from './user.service';
import { UserStrategy } from './user.strategy';
import { IamportModule } from '../iamport/iamport.module';
import { EmailSignInService } from './services/email-sign-in.service';
import { NaverSignInService } from './services/naver-sign-in.service';
import { EmailSignUpService } from './services/email-sign-up.service';
import { NaverSignUpService } from './services/naver-sign-up.service';
import { FacebookSignInService } from './services/facebook-sign-in.service';
import { FacebookSignUpService } from './services/facebook-sign-up.service';
import { KakaoSignInService } from './services/kakao-sign-in.service';
import { KakaoSignUpService } from './services/kakao-sign-up.service';
import { GoogleSignInService } from './services/google-sign-in.service';
import { GoogleSignUpService } from './services/google-sign-up.service';
import { HttpModule } from '@nestjs/axios';
import { AppleSignUpService } from './services/apple-sign-up.service';
import { AppleSignInService } from './services/apple-sign-in.service';
import { CounselService } from '../counsel/counsel.service';
import { BizmsgModule } from '../bizmsg/bizmsg.module';
import { UserInquiryService } from '../user-inquiry/user-inquiry.service';
import { IoredisModule } from '../ioredis/ioredis.module';
import { PaymentModule } from '../payment/payment.module';

@Module({
  imports: [
    JwtModule.registerAsync({
      useFactory: (configService: ConfigService) => {
        return {
          signOptions: {
            expiresIn: 60 * 60, // 1시간
            // expiresIn: 10, // 10초
          },
          secret: configService.get<string>('JWT_SECRET'),
        };
      },
      inject: [ConfigService],
    }),
    IamportModule,
    HttpModule,
    BizmsgModule,
    IoredisModule,
    PaymentModule,
  ],
  providers: [
    UserStrategy,
    UserResolver,
    UserService,
    PrismaService,
    PasswordService,
    FileService,
    RsaService,
    EmailSignInService,
    NaverSignInService,
    FacebookSignInService,
    KakaoSignInService,
    GoogleSignInService,
    EmailSignUpService,
    NaverSignUpService,
    FacebookSignUpService,
    KakaoSignUpService,
    GoogleSignUpService,
    AppleSignUpService,
    AppleSignInService,
    CounselService,
    UserInquiryService,
  ],
  exports: [UserService],
})
export class UserModule {}
