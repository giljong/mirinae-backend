import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtModule } from '@nestjs/jwt';
import { PasswordService, PrismaService } from 'src/services';
import { CorporationResolver } from './corporation.resolver';
import { CorporationService } from './corporation.service';
import { CorporationStrategy } from './corporation.strategy';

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
  ],
  providers: [
    CorporationStrategy,
    CorporationResolver,
    CorporationService,
    PrismaService,
    PasswordService,
  ],
})
export class CorporationModule {}
