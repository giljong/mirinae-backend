import { UseGuards } from '@nestjs/common';
import { Args, Context, Mutation, Query, Resolver } from '@nestjs/graphql';
import { FileUpload, GraphQLUpload } from 'graphql-upload';
import {
  PlatformAdminAuthGuard,
  PlatformAdminRolesGuard,
  CurrentUser,
  Roles,
} from 'src/common';
import { RolesGuard } from 'src/common/guards/roles.guard';
import { Notice, PlatformAdmin, PlatformAdminRoles, Role } from 'src/models';
import {
  CreateNoticeArgs,
  DeleteNoticeArgs,
  SeeNoticeDetailArgs,
  SeeNoticesArgs,
  SeeNoticesByAdminArgs,
  UpdateNoticeArgs,
} from './dto/args';
import { SeeNoticesByAdminOutput, SeeNoticesOutput } from './dto/output';
import { NoticeService } from './notice.service';

@Resolver()
export class NoticeResolver {
  constructor(private readonly noticeService: NoticeService) {}

  @Query(() => SeeNoticesOutput, {
    description: '공지사항 목록 조회',
  })
  seeNotices(@Args() data: SeeNoticesArgs, @Context() ctx: any) {
    ctx.description = '공지사항 목록 조회';
    return this.noticeService.seeNotices(data);
  }

  @Query(() => SeeNoticesByAdminOutput, {
    description: '공지사항 목록 조회 (관리자)',
  })
  @UseGuards(PlatformAdminAuthGuard, RolesGuard, PlatformAdminRolesGuard)
  @Roles(Role.PLATFORM_ADMIN, PlatformAdminRoles.READ_NOTICE)
  seeNoticesByAdmin(@Args() data: SeeNoticesByAdminArgs, @Context() ctx: any) {
    ctx.description = '공지사항 목록 조회 (관리자)';
    return this.noticeService.seeNoticesByAdmin(data);
  }

  @Query(() => Notice, {
    description: '공지사항 상세 조회',
  })
  seeNoticeDetail(@Args() data: SeeNoticeDetailArgs, @Context() ctx: any) {
    ctx.description = '공지사항 상세 조회';
    return this.noticeService.seeNoticeDetail(data);
  }

  @Mutation(() => Boolean, {
    description: '공지사항 생성 (관리자)',
  })
  @UseGuards(PlatformAdminAuthGuard, RolesGuard, PlatformAdminRolesGuard)
  @Roles(Role.PLATFORM_ADMIN, PlatformAdminRoles.WRITE_NOTICE)
  createNotice(
    @Args() data: CreateNoticeArgs,
    @CurrentUser() platformAdmin: PlatformAdmin,
    @Context() ctx: any,
  ) {
    ctx.description = '공지사항 생성 (관리자)';
    return this.noticeService.createNotice(data, platformAdmin.id);
  }

  @Mutation(() => Boolean, {
    description: '공지사항 수정 (관리자)',
  })
  @UseGuards(PlatformAdminAuthGuard, RolesGuard, PlatformAdminRolesGuard)
  @Roles(Role.PLATFORM_ADMIN, PlatformAdminRoles.WRITE_NOTICE)
  updateNotice(
    @Args() data: UpdateNoticeArgs,
    @CurrentUser() platformAdmin: PlatformAdmin,
    @Context() ctx: any,
  ) {
    ctx.description = '공지사항 수정 (관리자)';
    return this.noticeService.updateNotice(data, platformAdmin.id);
  }

  @Mutation(() => Boolean, {
    description: '공지사항 삭제 (관리자)',
  })
  @UseGuards(PlatformAdminAuthGuard, RolesGuard, PlatformAdminRolesGuard)
  @Roles(Role.PLATFORM_ADMIN, PlatformAdminRoles.WRITE_NOTICE)
  deleteNotice(@Args() data: DeleteNoticeArgs, @Context() ctx: any) {
    ctx.description = '공지사항 삭제 (관리자)';
    return this.noticeService.deleteNotice(data);
  }

  @Mutation(() => String, {
    description: '공지사항 이미지 업로드 (관리자)',
  })
  @UseGuards(PlatformAdminAuthGuard, RolesGuard, PlatformAdminRolesGuard)
  @Roles(Role.PLATFORM_ADMIN, PlatformAdminRoles.WRITE_NOTICE)
  uploadNoticeImage(
    @Args({ name: 'file', type: () => GraphQLUpload })
    file: FileUpload,
    @Context() ctx: any,
  ) {
    ctx.description = '공지사항 이미지 업로드 (관리자)';
    return this.noticeService.uploadNoticeImage(file);
  }
}
