import { BadRequestException, Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as crypto from 'crypto';

@Injectable()
export class RsaService {
  private readonly rsaPrivateKey: string;

  constructor(private readonly configService: ConfigService) {
    this.rsaPrivateKey = this.configService
      .get<string>('RSA_PRIVATE_KEY')
      .replace(/\\n/g, '\n');
  }

  // 해독화된 프라이빗키 받아서 암호화
  rsaDecryption(encryptPrivateKey: string): string {
    try {
      return crypto
        .privateDecrypt(
          this.rsaPrivateKey,
          Buffer.from(encryptPrivateKey, 'base64'),
        )
        .toString('utf8');
    } catch (e) {
      console.log('rsaDecryption: ', e);
      throw new BadRequestException({ message: '올바른 키가 아닙니다.' });
    }
  }

  // 퍼블릭키로 암호화

  rsaEncryptionWithPublicKey(publicKey: string, text: string) {
    return crypto
      .publicEncrypt(
        {
          key:
            '-----BEGIN PUBLIC KEY-----\n' +
            publicKey +
            '\n-----END PUBLIC KEY-----',
          padding: crypto.constants.RSA_PKCS1_PADDING,
        },
        Buffer.from(text),
      )
      .toString('base64');
  }
}
