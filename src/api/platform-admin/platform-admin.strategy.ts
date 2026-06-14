import { ExtractJwt, Strategy } from 'passport-jwt';
import { PassportStrategy } from '@nestjs/passport';
import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PlatformAdminService } from './platform-admin.service';
import { ValidateArgs } from './dto/args';

@Injectable()
export class PlatformAdminStrategy extends PassportStrategy(
  Strategy,
  'platform-admin-strategy',
) {
  constructor(
    readonly configService: ConfigService,
    private readonly platformAdminService: PlatformAdminService,
  ) {
    super({
      name: 'platform-admin-strategy',
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: configService.get('JWT_SECRET'),
    });
  }

  validate(payload: ValidateArgs) {
    return this.platformAdminService.validate(payload);
  }
}
