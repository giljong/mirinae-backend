import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtModule } from '@nestjs/jwt';
import { GoogleOtpService, PasswordService, PrismaService } from 'src/services';
import { PlatformAdminResolver } from './platform-admin.resolver';
import { PlatformAdminService } from './platform-admin.service';
import { PlatformAdminStrategy } from './platform-admin.strategy';

@Module({
  imports: [
    JwtModule.registerAsync({
      useFactory: (configService: ConfigService) => {
        return {
          signOptions: {
            // TODO: 실 운영 시 변경
            expiresIn: 60 * 60 * 12, // 12시간
            // expiresIn: 10,
          },
          secret: configService.get<string>('JWT_SECRET'),
        };
      },
      inject: [ConfigService],
    }),
  ],
  providers: [
    PlatformAdminStrategy,
    PlatformAdminResolver,
    PlatformAdminService,
    PrismaService,
    GoogleOtpService,
    PasswordService,
  ],
})
export class PlatformAdminModule {}
