import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtModule } from '@nestjs/jwt';
import { PasswordService, PrismaService } from 'src/services';
import { EnterpriseAdminResolver } from './enterprise-admin.resolver';
import { EnterpriseAdminService } from './enterprise-admin.service';
import { EnterpriseAdminStrategy } from './enterprise-admin.strategy';

@Module({
  imports: [
    JwtModule.registerAsync({
      useFactory: (configService: ConfigService) => {
        return {
          signOptions: {
            expiresIn: 60 * 60, // 1시간
            // expiresIn: 20,
          },
          secret: configService.get<string>('JWT_SECRET'),
        };
      },
      inject: [ConfigService],
    }),
  ],
  providers: [
    EnterpriseAdminResolver,
    EnterpriseAdminService,
    EnterpriseAdminStrategy,
    PasswordService,
    PrismaService,
  ],
})
export class EnterpriseAdminModule {}
