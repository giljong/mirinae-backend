import { SetMetadata } from '@nestjs/common';

export const TTL_KEY = 'ttl';
export const TTL = (ttl: number) => SetMetadata(TTL_KEY, ttl);
