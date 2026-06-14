import { UseGuards } from '@nestjs/common';
import { Args, Context, Mutation, Query, Resolver } from '@nestjs/graphql';
import { FileUpload, GraphQLUpload } from 'graphql-upload';
import {
  PlatformAdminAuthGuard,
  PlatformAdminRolesGuard,
  Roles,
  RolesGuard,
} from 'src/common';
import { Event, PlatformAdminRoles, Role } from 'src/models';
import {
  CreateEventByPlatformAdminArgs,
  DeleteEventByPlatformAdmin,
  SeeEventDetailByPlatformAdminArgs,
  SeeEventDetailByUserArgs,
  SeeEventsByPlatformAdminArgs,
  SeeEventsByUserArgs,
  UpdateEventByPlatformAdminArgs,
  UpdateEventIndexByPlatformAdminArgs,
} from './dto/args';
import {
  SeeEventDetailByPlatformAdminOutput,
  SeeEventsByPlatformAdminOutput,
  SeeEventsByUserOutput,
} from './dto/output';
import { EventService } from './event.service';

@Resolver()
export class EventResolver {
  constructor(private readonly eventService: EventService) {}

  @Query(() => SeeEventsByUserOutput, {
    description: '이벤트 목록 조회 (사용자)',
  })
  seeEventsByUser(@Args() data: SeeEventsByUserArgs, @Context() ctx: any) {
    ctx.description = '이벤트 목록 조회 (사용자)';
    return this.eventService.seeEventsByUser(data);
  }

  @Query(() => SeeEventsByPlatformAdminOutput, {
    description: '이벤트 목록 조회 (관리자)',
  })
  @UseGuards(PlatformAdminAuthGuard, RolesGuard, PlatformAdminRolesGuard)
  @Roles(Role.PLATFORM_ADMIN, PlatformAdminRoles.READ_EVENT)
  seeEventsByPlatformAdmin(
    @Args() data: SeeEventsByPlatformAdminArgs,
    @Context() ctx: any,
  ) {
    ctx.description = '이벤트 목록 조회 (관리자)';
    return this.eventService.seeEventsByPlatformAdmin(data);
  }

  @Query(() => SeeEventDetailByPlatformAdminOutput, {
    description: '이벤트 상세 조회 (관리자)',
  })
  @UseGuards(PlatformAdminAuthGuard, RolesGuard, PlatformAdminRolesGuard)
  @Roles(Role.PLATFORM_ADMIN, PlatformAdminRoles.READ_EVENT)
  seeEventDetailByPlatformAdmin(
    @Args() data: SeeEventDetailByPlatformAdminArgs,
    @Context() ctx: any,
  ) {
    ctx.description = '이벤트 상세 조회 (관리자)';
    return this.eventService.seeEventDetailByPlatformAdmin(data);
  }

  @Query(() => Event, {
    description: '이벤트 상세 조회 (사용자)',
  })
  seeEventDetailByUser(
    @Args() data: SeeEventDetailByUserArgs,
    @Context() ctx: any,
  ) {
    ctx.description = '이벤트 상세 조회 (사용자)';
    return this.eventService.seeEventDetailByUser(data);
  }

  @Mutation(() => Boolean, {
    description: '이벤트 생성 (관리자)',
  })
  @UseGuards(PlatformAdminAuthGuard, RolesGuard, PlatformAdminRolesGuard)
  @Roles(Role.PLATFORM_ADMIN, PlatformAdminRoles.WRITE_EVENT)
  createEventByPlatformAdmin(
    @Args() data: CreateEventByPlatformAdminArgs,
    @Context() ctx: any,
  ) {
    ctx.description = '이벤트 생성 (관리자)';
    return this.eventService.createEventByPlatformAdmin(data);
  }

  @Mutation(() => Boolean, {
    description: '이벤트 수정 (관리자)',
  })
  @UseGuards(PlatformAdminAuthGuard, RolesGuard, PlatformAdminRolesGuard)
  @Roles(Role.PLATFORM_ADMIN, PlatformAdminRoles.WRITE_EVENT)
  updateEventByPlatformAdmin(
    @Args() data: UpdateEventByPlatformAdminArgs,
    @Context() ctx: any,
  ) {
    ctx.description = '이벤트 수정 (관리자)';
    return this.eventService.updateEventByPlatformAdmin(data);
  }

  @Mutation(() => Boolean, {
    description: '이벤트 삭제 (관리자)',
  })
  @UseGuards(PlatformAdminAuthGuard, RolesGuard, PlatformAdminRolesGuard)
  @Roles(Role.PLATFORM_ADMIN, PlatformAdminRoles.WRITE_EVENT)
  deleteEventByPlatformAdmin(
    @Args() data: DeleteEventByPlatformAdmin,
    @Context() ctx: any,
  ) {
    ctx.description = '이벤트 삭제 (관리자)';
    return this.eventService.deleteEventByPlatformAdmin(data);
  }

  @Mutation(() => Boolean, {
    description: '이벤트 순서 변경 (관리자)',
  })
  @UseGuards(PlatformAdminAuthGuard, RolesGuard, PlatformAdminRolesGuard)
  @Roles(Role.PLATFORM_ADMIN, PlatformAdminRoles.WRITE_EVENT)
  updateEventIndexByPlatformAdmin(
    @Args() data: UpdateEventIndexByPlatformAdminArgs,
    @Context() ctx: any,
  ) {
    ctx.description = '이벤트 순서 변경 (관리자)';
    return this.eventService.updateEventIndexByPlatformAdmin(data);
  }

  @Mutation(() => String, {
    description: '이벤트 이미지 업로드 (관리자)',
  })
  @UseGuards(PlatformAdminAuthGuard, RolesGuard, PlatformAdminRolesGuard)
  @Roles(Role.PLATFORM_ADMIN, PlatformAdminRoles.WRITE_EVENT)
  uploadEventImage(
    @Args({ name: 'file', type: () => GraphQLUpload })
    file: FileUpload,
    @Context() ctx: any,
  ) {
    ctx.description = '이벤트 이미지 업로드 (관리자)';
    return this.eventService.uploadEventImage(file);
  }
}
