import { Module } from '@nestjs/common';
import { PrismaService } from 'src/services';
import { UserInquiryCategoryResolver } from './user-inquiry-category.resolver';
import { UserInquiryCategoryService } from './user-inquiry-category.service';

@Module({
  providers: [
    UserInquiryCategoryResolver,
    UserInquiryCategoryService,
    PrismaService,
  ],
})
export class UserInquiryCategoryModule {}
