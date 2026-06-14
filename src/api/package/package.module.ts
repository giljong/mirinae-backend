import { Module } from '@nestjs/common';
import { PrismaService } from 'src/services';
import { IoredisModule } from '../ioredis/ioredis.module';
import { UserModule } from '../user/user.module';
import { PackageResolver } from './package.resolver';
import { PackageService } from './package.service';

@Module({
  imports: [IoredisModule, UserModule],
  providers: [PackageResolver, PackageService, PrismaService],
})
export class PackageModule {}
