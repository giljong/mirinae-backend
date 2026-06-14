import { ConfigService } from '@nestjs/config';
import { TransformFnParams } from 'class-transformer';
import { RsaService } from 'src/services';

export function DecryptedValue(params: TransformFnParams) {
  const configService = new ConfigService();
  const rsaService = new RsaService(configService);
  const decryptedValue = rsaService.rsaDecryption(params.value);
  return decryptedValue;
}
