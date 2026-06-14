import { Injectable } from '@nestjs/common';
import * as speakeasy from 'speakeasy';
import * as qrcode from 'qrcode';
import { CreateQRCodeURLAndSecretOutput } from './google-otp.types';

@Injectable()
export class GoogleOtpService {
  // QR Code URL 생성
  createQRCodeURLAndSecret(
    email: string,
  ): Promise<CreateQRCodeURLAndSecretOutput> {
    return new Promise((resolve, reject) => {
      const secret = this.createSecret(email);

      qrcode.toDataURL(secret.otpauth_url, (err: Error, url: string) => {
        if (err) {
          return reject(err);
        }

        resolve({
          url,
          secret: secret.base32,
        });
      });
    });
  }

  // 토큰 검증
  verify(token: string, secret: string): boolean {
    const isVerify = speakeasy.totp.verify({
      secret,
      encoding: 'base32',
      token,
    });

    return isVerify;
  }

  // secret 생성
  private createSecret(email: string): speakeasy.GeneratedSecretWithOtpAuthUrl {
    const secret = speakeasy.generateSecret({
      length: 20,
      issuer: `${email}`,
      otpauth_url: true,
      name: `미리내 OTP - ${email}`,
    });

    return secret;
  }
}
