import { Strategy, ExtractJwt } from 'passport-jwt';
import { PassportStrategy } from '@nestjs/passport';
import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { ValidateArgs } from './dto/args';
import { CorporationService } from './corporation.service';

const cookieExtractor = (req) => {
  if (req && req.cookies && req.cookies['@accessToken']) {
    return req.cookies['@accessToken'];
  }

  if (req.headers.authorization) {
    return req.headers.authorization.replace('Bearer ', '');
  }
};

@Injectable()
export class CorporationStrategy extends PassportStrategy(
  Strategy,
  'corporation-strategy',
) {
  constructor(
    readonly configService: ConfigService,
    private readonly corporationService: CorporationService,
  ) {
    super({
      name: 'corporation-strategy',
      jwtFromRequest: ExtractJwt.fromExtractors([cookieExtractor]),
      ignoreExpiration: false,
      secretOrKey: configService.get('JWT_SECRET'),
    });
  }

  validate(payload: ValidateArgs) {
    console.log('hihi');
    return this.corporationService.validate(payload);
  }
}
