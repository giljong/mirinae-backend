import { Module } from '@nestjs/common';
import { PrismaService } from 'src/services';
import { IoredisService } from '../ioredis/ioredis.service';
import { FavoriteResolver } from './favorite.resolver';
import { FavoriteService } from './favorite.service';

@Module({
  providers: [FavoriteResolver, FavoriteService, PrismaService, IoredisService],
})
export class FavoriteModule {}
